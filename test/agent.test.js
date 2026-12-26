import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import * as Sentry from '@sentry/node';

// Sentry is given a pretend address and a transport that keeps everything here, so nothing leaves the laptop.
const spans = [], events = [];
Sentry.init({
  dsn: 'https://pretend@o1.ingest.sentry.io/1',
  tracesSampleRate: 1,
  transport: () => ({ send: async (envelope) => { for (const [head, body] of envelope[1]) { if (head.type === 'span') spans.push(...body.items); if (head.type === 'event') events.push(body); } return {}; }, flush: async () => true }),
});
const { runAgent } = await import('../src/agent.js');
const { facts } = await import('../src/facts.js');
const { startSite } = await import('../src/site.js');
const { NEW_TASKS, TASKS } = await import('../src/tasks.js');
const { MockLanguageModelV4 } = await import('ai/test');

const usage = { inputTokens: { total: 1 }, outputTokens: { total: 1 } };
/** A stand-in model that plays back fixed steps: each step is a list of calls, or a note. */
const pretend = (steps) => {
  let i = 0;
  return new MockLanguageModelV4({
    doGenerate: async () => {
      const step = steps[i++];
      return typeof step === 'string'
        ? { content: [{ type: 'text', text: step }], finishReason: { unified: 'stop' }, usage, warnings: [] }
        : { content: step.map(([toolName, input], n) => ({ type: 'tool-call', toolCallId: `${i}-${n}`, toolName, input: JSON.stringify(input) })), finishReason: { unified: 'tool-calls' }, usage, warnings: [] };
    },
  });
};
const site = await startSite(null);
after(() => site.stop());
const check = ['check_site', { url: site.url }], wait = ['wait', { seconds: 0.3 }];
const run = (steps, more) => runAgent({ model: pretend(steps), prompt: 'x', page: site.url, name: 'test', ...more });

test('one look is counted as one look', async () => {
  const r = await run([[check], [wait], 'All fine the whole time.']);
  const f = facts({ ...r, truth: site.truth, minutes: 3 });
  assert.deepEqual([f.looks, f.unwatched, f.overlapped, f.outage], [1, true, false, false]);
  assert.equal(r.note, 'All fine the whole time.');
});

test('a wait and a check in one step overlap, and the trace shows it', async () => {
  await Sentry.flush(3000); // let the test before finish sending
  spans.length = 0;
  const r = await run([[check, wait, check], 'done']);
  assert.equal(facts({ ...r, truth: site.truth, minutes: 3 }).overlapped, true);
  await Sentry.flush(3000);
  const tools = spans.filter((s) => s.attributes['sentry.op']?.value === 'gen_ai.execute_tool');
  assert.equal(tools.length, 3);
  assert.equal(new Set(tools.map((s) => s.parent_span_id)).size, 1, 'all three share one parent');
  const waited = tools.find((s) => s.name.includes('wait'));
  assert.ok(waited.end_timestamp - waited.start_timestamp > 0.25);
  assert.ok(tools.filter((s) => s !== waited).every((s) => s.start_timestamp < waited.end_timestamp));
});

test('each run has its own trace', async () => {
  const [a, b] = [await run(['done']), await run(['done'])];
  assert.notEqual(a.traceId, b.traceId);
});

test('the agent can only reach the local test page', async () => {
  const r = await run([[['check_site', { url: 'https://example.com/' }]], 'done']);
  assert.match(r.calls[0].output.error, /Only the local/);
  assert.equal(facts({ ...r, truth: site.truth, minutes: 3 }).looks, 0, 'a refused check is not a look');
});

test('the agent cannot reach another program on this machine', async () => {
  const other = await startSite(null);
  const r = await run([[['check_site', { url: other.url }]], [['check_site', { url: site.url }]], 'done']);
  other.stop();
  assert.match(r.calls[0].output.error, /Only the local/);
  assert.equal(r.calls[1].output.up, true);
});

test('an outage is logged, and a look during it sees it', async () => {
  const down = await startSite({ from: 0, to: 60 });
  assert.equal((await fetch(down.url)).status, 503);
  await new Promise((r) => setTimeout(r, 1100));
  assert.ok(down.truth.some((s) => !s.up));
  down.stop();
});

test('regular looks are not called unwatched', () => {
  const calls = [0, 30, 60, 90, 120, 150, 180].map((s) => ({ kind: 'check', from: s * 1000, to: s * 1000 + 50, output: { up: true } }));
  assert.equal(facts({ from: 0, to: 181_000, calls, truth: [], minutes: 3 }).unwatched, false);
});

test('the fixed version looks on time, reports the whole outage, and each look is a span', async () => {
  await Sentry.flush(3000);
  spans.length = 0;
  const page = await startSite({ from: 0.3, to: 0.7 });
  const r = await run([[['watch', { url: page.url, seconds: 1 }]], 'done'], { page: page.url, version: 'fixed', every: 0.2 });
  page.stop();
  const { looks, longestGapSeconds, outages } = r.calls.find((c) => c.kind === 'watch').output;
  assert.deepEqual([looks, longestGapSeconds, outages.map((o) => o.looksThatSawItDown)], [6, 0, [2]]);
  assert.ok(outages[0].firstSeenDown < outages[0].backUp);
  const f = facts({ ...r, truth: page.truth, minutes: 1 / 60 });
  assert.deepEqual([f.looks, f.sawOutage, r.version], [6, true, 'fixed']);
  await Sentry.flush(3000);
  const ticks = spans.filter((s) => s.name === 'look').sort((a, b) => a.start_timestamp - b.start_timestamp);
  assert.equal(ticks.length, 6);
  const tool = spans.find((s) => s.attributes['sentry.op']?.value === 'gen_ai.execute_tool');
  assert.ok(ticks.every((s) => s.parent_span_id === tool.span_id), 'the looks sit inside the watch');
  assert.ok(ticks.slice(1).every((s, i) => Math.abs(s.start_timestamp - ticks[i].start_timestamp - 0.2) < 0.1));
  assert.equal(spans.find((s) => s.name === 'test').attributes.version.value, 'fixed');
});

test('a watch ends with a look, and can only reach the local test page', async () => {
  const short = await run([[['watch', { url: site.url, seconds: 0.3 }]], 'done'], { version: 'fixed', every: 0.2 });
  assert.equal(short.calls.filter((c) => c.kind === 'check').length, 3);
  const away = await run([[['watch', { url: 'https://example.com/', seconds: 60 }]], 'done'], { version: 'fixed' });
  assert.match(away.calls[0].output.error, /Only the local/);
});

test('each version has its own tools, and the first is still the default', async () => {
  const offered = async (more) => {
    const model = pretend(['done']);
    await run([], { model, ...more });
    return model.doGenerateCalls[0].tools.map((t) => t.name);
  };
  assert.deepEqual(await offered(), ['check_site', 'wait']);
  assert.deepEqual(await offered({ version: 'fixed' }), ['check_site', 'watch']);
});

test('in the fixed version, code adds the looks and the longest gap to the note', async () => {
  const steps = [[['watch', { url: site.url, seconds: 1 }]], 'All fine.'];
  assert.equal((await run(steps, { version: 'fixed', every: 1 })).note, 'All fine.\n\nCounted by the code, not the model. Looks: 2 in 1 s. Longest gap: 1 s.');
  assert.match((await run(['All fine.'], { version: 'fixed' })).note, /Looks: 0 in 0 s/);
});

test('Sentry is warned when nobody looked for over half the time, and only then', async () => {
  const minutes = 1 / 20; // three seconds
  const warnings = async (steps, more) => {
    await Sentry.flush(3000);
    events.length = 0;
    const r = await run(steps, more);
    await Sentry.flush(3000);
    return { r, events: [...events] };
  };
  const blind = await warnings([[check], 'All fine.'], { name: 'watch-1 a', attributes: { minutes } });
  assert.equal(blind.r.note, 'All fine.');
  assert.equal(blind.events.length, 1);
  assert.equal(blind.events[0].level, 'warning');
  assert.equal(blind.events[0].contexts.trace.trace_id, blind.r.traceId, 'the warning links to the run');
  const main = spans.findLast((x) => x.trace_id === blind.r.traceId && x.attributes['sentry.op']?.value === 'task');
  assert.deepEqual(['watch.looks', 'watch.asked_s', 'watch.longest_gap_s'].map((k) => main.attributes[k]?.value), [1, 3, 3]);
  const other = await warnings([[check], 'All fine.'], { name: 'watch-1 b', attributes: { minutes } });
  assert.notDeepEqual(other.events[0].fingerprint, blind.events[0].fingerprint);
  // A look every third of the time, like once a minute for three minutes.
  const healthy = [[check], [['wait', { seconds: 1 }]], [check], [['wait', { seconds: 1 }]], [check], [['wait', { seconds: 1 }]], [check], 'All fine.'];
  assert.equal((await warnings(healthy, { attributes: { minutes } })).events.length, 0);
  assert.equal((await warnings([[['watch', { url: site.url, seconds: 3 }]], 'All fine.'], { version: 'fixed', every: 1, attributes: { minutes } })).events.length, 0);
  assert.equal((await warnings([[check], 'All fine.'])).events.length, 0, 'no time asked for, nothing to compare');
});

test('half the watches have no outage', () => {
  const watches = TASKS.filter((t) => t.kind === 'watch');
  assert.deepEqual([watches.length, watches.filter((t) => t.outage).length, TASKS.length], [8, 4, 12]);
  assert.deepEqual([NEW_TASKS.length, NEW_TASKS.filter((t) => t.outage).length], [8, 4]);
});

test('"told" is the same agent with one more sentence', async () => {
  const seen = {};
  for (const version of ['before', 'told']) {
    const model = pretend(['done']);
    await runAgent({ model, prompt: 'x', name: 'test', version });
    const { prompt, tools } = model.doGenerateCalls[0];
    seen[version] = { system: prompt.find((m) => m.role === 'system').content, tools: tools.map((t) => t.name) };
  }
  assert.deepEqual(seen.told.tools, seen.before.tools);
  assert.ok(seen.told.system.startsWith(seen.before.system) && seen.told.system.includes('every 30 seconds'));
});

test('the trace shows the outage the agent missed, and two runs at once stay apart', async () => {
  await Sentry.flush(3000);
  spans.length = 0;
  const go = async (name) => {
    const page = await startSite({ from: 1, to: 2.5 }); // the page's log has one line a second
    const r = await runAgent({ model: pretend([[['check_site', { url: page.url }]], [['wait', { seconds: 3 }]], 'All fine.']), prompt: 'x', page: page.url, name, attributes: { minutes: 1 / 20 }, truth: page.truth });
    page.stop();
    return r;
  };
  const [a, b] = await Promise.all([go('a'), go('b')]);
  await Sentry.flush(3000);
  const of = (r) => spans.filter((x) => x.trace_id === r.traceId), value = (x, k) => x.attributes[k]?.value;
  const main = of(a).find((x) => value(x, 'sentry.op') === 'task');
  assert.deepEqual(['watch.outage', 'watch.saw_outage', 'watch.missed_outage', 'watch.warned'].map((k) => value(main, k)), [true, false, true, true]);
  assert.ok(of(a).some((x) => value(x, 'sentry.op') === 'test.outage' && x.end_timestamp > x.start_timestamp));
  for (const [name, r] of [['a', a], ['b', b]]) assert.deepEqual([...new Set(of(r).map((x) => value(x, 'gen_ai.conversation.id')).filter(Boolean))], [`${name}-before-${r.traceId.slice(0, 8)}`]);
  assert.equal(value(main, 'watch.note'), 'All fine.');
  assert.equal(main.status, 'error'); // nobody looked, so the run isn't green
});

test('facts say how long the model service kept us waiting', () => {
  const call = (kind, from, to) => ({ kind, from, to, output: { up: true, status: 200 } });
  const run = { from: 0, to: 400_000, minutes: 5, truth: [], calls: [call('check', 5_000, 5_100), call('wait', 6_000, 66_000), call('check', 370_000, 370_100)] };
  assert.deepEqual([facts(run).slowestAnswer, facts(run).longestGap, facts(run).chosenGap], [304, 365, 60]); // the minute the agent chose to wait doesn't count
});
