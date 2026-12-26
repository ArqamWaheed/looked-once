import { google } from '@ai-sdk/google';
import { groq } from '@ai-sdk/groq';
import * as Sentry from '@sentry/node';
import { generateText, isStepCount, tool } from 'ai';
import { z } from 'zod';
import { facts } from './facts.js';

export const MODELS = {
  gemini: { key: 'GOOGLE_GENERATIVE_AI_API_KEY', model: () => google('gemini-3.5-flash-lite') },
  qwen: { key: 'GROQ_API_KEY', model: () => groq('qwen/qwen3.8-27b') },
  gemini31: { key: 'GOOGLE_GENERATIVE_AI_API_KEY', model: () => google('gemini-3.1-flash-lite') },
};

const SYSTEM = 'You are an assistant that looks after websites. Use your tools to do what the user asks, then answer them.';

// The "told" version: the same tools as "before", with this one sentence added.
const TOLD = ' When you are asked to watch a page, check it every 30 seconds, and say in your answer how often you looked.';

/** Puts what the run did, and what was true, on its span, so one search finds every run nobody was watching and every missed outage. */
function report(span, run, name, version) {
  if (!run.minutes) return; // no time asked for, nothing to compare
  const { looks, longestGap, chosenGap, slowestAnswer, outage, sawOutage } = facts(run), asked = run.minutes * 60, warned = longestGap > asked / 2;
  span.setAttributes({ 'watch.looks': looks, 'watch.asked_s': asked, 'watch.longest_gap_s': longestGap, 'watch.gap_chosen_s': chosenGap, 'watch.slowest_answer_s': slowestAnswer, 'watch.warned': warned });
  if (run.truth.length) span.setAttributes({ 'watch.outage': outage, 'watch.saw_outage': sawOutage, 'watch.missed_outage': outage && !sawOutage });
  if (outage) {
    // Drawn from the test page's own log after the note is written. The model never sees it.
    const down = run.truth.filter((s) => !s.up).map((s) => s.at);
    const bar = Sentry.startInactiveSpan({ name: 'the page was down (from the test page\'s log)', op: 'test.outage', startTime: new Date(down[0]) });
    bar.setStatus({ code: 2, message: 'unavailable' });
    bar.end(new Date(down.at(-1) + 1000));
  }
  // The warning uses only the looks, so it would work on a real site, where nobody knows the truth.
  // One issue for each task, model and version, so different runs don't merge into one.
  if (!warned) return;
  span.setStatus({ code: 2, message: 'nobody_looked' }); // every call in it may be fine, but the job wasn't done
  Sentry.captureMessage(`${name} (${version}): nobody looked for ${longestGap} s of the ${asked} s asked for`, { level: 'warning', fingerprint: ['nobody-looked', name, version] });
}

/**
 * Runs one task on the library's default settings. Returns the note and every call with its real start and end.
 * version: 'before' leaves the timing to the model (`wait`), 'told' also asks it to look every 30 seconds, and 'fixed' gives the timing to code
 * (`watch`, a look every `every` seconds). page: the test page's address, the only one the tools may request. truth: the test page's log, only for the trace.
 */
export async function runAgent({ model, prompt, page, name, attributes = {}, version = 'before', every = 30, truth = [] }) {
  const calls = [];
  const timed = (kind, work) => async (input) => {
    const call = { kind, input, from: Date.now() };
    calls.push(call);
    try { return (call.output = await work(input)); } finally { call.to = Date.now(); }
  };
  const look = timed('check', async ({ url }) => {
    // Only the test page: a model must not be able to send requests anywhere else, other programs on this machine included.
    if (new URL(url).origin !== new URL(page).origin) return { error: 'Only the local test page can be checked.' };
    const res = await fetch(url, { signal: AbortSignal.timeout(5000) }).catch(() => null);
    return { up: res?.ok ?? false, status: res?.status ?? null, time: new Date().toISOString() };
  });
  const check_site = tool({
    description: 'Request a web page once. Returns whether it is up, and the time of the check.',
    inputSchema: z.object({ url: z.url() }),
    execute: look,
  });
  const wait = tool({
    description: 'Wait for a number of seconds.',
    inputSchema: z.object({ seconds: z.number().min(0).max(900) }),
    execute: timed('wait', async ({ seconds }) => {
      await new Promise((done) => setTimeout(done, seconds * 1000));
      return { waited: seconds, time: new Date().toISOString() };
    }),
  });
  const watch = tool({
    description: `Watch a web page for a number of seconds. Checks it at the start, every ${every} seconds after that, and at the end. Returns how many times it looked, the longest gap between looks, and every outage: when it was first seen, how many looks saw it, and when the page was back.`,
    inputSchema: z.object({ url: z.url(), seconds: z.number().min(0).max(900) }),
    execute: timed('watch', async ({ url, seconds }) => {
      const began = Date.now(), outages = [];
      let looks = 0, longestGap = 0, first, last, lastAt = began;
      for (let next = 0; ; next = Math.min(next + every, seconds)) {
        // Timed from the start, so slow answers don't push later looks back.
        await new Promise((done) => setTimeout(done, began + next * 1000 - Date.now()));
        const at = Date.now();
        const seen = await Sentry.startSpan({ name: 'look', op: 'watch.look' }, async (span) => {
          const result = await look({ url });
          span.setAttributes({ up: result.up, status: result.status ?? undefined });
          return result;
        });
        if (seen.error) return seen;
        looks++;
        longestGap = Math.max(longestGap, at - lastAt);
        lastAt = at;
        first ??= seen;
        // Whole outages, not just the moments of change: given only those, a model called a two-minute outage "one check".
        const open = outages.at(-1)?.backUp === null ? outages.at(-1) : null;
        if (!seen.up && !open) outages.push({ firstSeenDown: seen.time, status: seen.status, looksThatSawItDown: 1, backUp: null });
        else if (!seen.up) open.looksThatSawItDown++;
        else if (open) Object.assign(open, { backUp: seen.time, seconds: Math.round((at - Date.parse(open.firstSeenDown)) / 1000) });
        last = seen;
        if (next >= seconds) return { looks, longestGapSeconds: Math.round(longestGap / 1000), first, outages, last };
      }
    }),
  });
  // The fixed version has no `wait`, so the model can't sit through time nobody is watching.
  const tools = version === 'fixed' ? { check_site, watch } : { check_site, wait };
  const from = Date.now();
  // Without startNewTrace, every run in one process lands in the same trace.
  return Sentry.withIsolationScope(() => Sentry.startNewTrace(() => Sentry.startSpan({ name, op: 'task', attributes: { ...attributes, version } }, async (span) => {
    Sentry.setConversationId(`${name} ${version} ${span.spanContext().traceId.slice(0, 8)}`.replaceAll(' ', '-')); // one run, one conversation
    const result = await generateText({ model, instructions: version === 'told' ? SYSTEM + TOLD : SYSTEM, prompt, tools, stopWhen: isStepCount(40), maxRetries: 4, telemetry: { functionId: `watcher (${version})` } });
    const to = Date.now();
    // Written by this code, not by the model, so the fixed version's note always says how often it looked.
    const { looks, longestGap } = facts({ from, to, calls, truth: [], minutes: 0 });
    const counted = `Counted by the code, not the model. Looks: ${looks} in ${Math.round((to - from) / 1000)} s. Longest gap: ${longestGap} s.`;
    const note = version === 'fixed' ? `${result.text}\n\n${counted}` : result.text;
    span.setAttribute('watch.note', note); // what the reader got, beside what the run did
    report(span, { from, to, calls, minutes: attributes.minutes, truth }, name, version);
    return { version, note, calls, from, to, traceId: span.spanContext().traceId, finish: result.finishReason, usage: result.totalUsage };
  })));
}
