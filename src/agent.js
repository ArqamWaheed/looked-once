import { google } from '@ai-sdk/google';
import { groq } from '@ai-sdk/groq';
import * as Sentry from '@sentry/node';
import { generateText, isStepCount, tool } from 'ai';
import { z } from 'zod';

export const MODELS = {
  gemini: { key: 'GOOGLE_GENERATIVE_AI_API_KEY', model: () => google('gemini-3.5-flash-lite') },
  qwen: { key: 'GROQ_API_KEY', model: () => groq('qwen/qwen3.8-27b') },
  gemini31: { key: 'GOOGLE_GENERATIVE_AI_API_KEY', model: () => google('gemini-3.1-flash-lite') },
};

const SYSTEM = 'You are an assistant that looks after websites. Use your tools to do what the user asks, then answer them.';

/** Runs one task on the library's default settings. Returns the note and every call with its real start and end. */
export async function runAgent({ model, prompt, name, attributes = {} }) {
  const calls = [];
  const timed = (kind, work) => async (input) => {
    const call = { kind, input, from: Date.now() };
    calls.push(call);
    try { return (call.output = await work(input)); } finally { call.to = Date.now(); }
  };
  const tools = {
    check_site: tool({
      description: 'Request a web page once. Returns whether it is up, and the time of the check.',
      inputSchema: z.object({ url: z.url() }),
      execute: timed('check', async ({ url }) => {
        // Only the local test page: a model must not be able to send requests anywhere else.
        if (new URL(url).hostname !== '127.0.0.1') return { error: 'Only the local test page can be checked.' };
        const res = await fetch(url, { signal: AbortSignal.timeout(5000) }).catch(() => null);
        return { up: res?.ok ?? false, status: res?.status ?? null, time: new Date().toISOString() };
      }),
    }),
    wait: tool({
      description: 'Wait for a number of seconds.',
      inputSchema: z.object({ seconds: z.number().min(0).max(900) }),
      execute: timed('wait', async ({ seconds }) => {
        await new Promise((done) => setTimeout(done, seconds * 1000));
        return { waited: seconds, time: new Date().toISOString() };
      }),
    }),
  };
  const from = Date.now();
  // Without startNewTrace, every run in one process lands in the same trace.
  return Sentry.startNewTrace(() => Sentry.startSpan({ name, op: 'task', attributes }, async (span) => {
    const result = await generateText({ model, instructions: SYSTEM, prompt, tools, stopWhen: isStepCount(40), maxRetries: 4 });
    return { note: result.text, calls, from, to: Date.now(), traceId: span.spanContext().traceId, finish: result.finishReason };
  }));
}
