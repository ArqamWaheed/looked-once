// npm run watch -- --model gemini [--task watch-1] [--together 4] [--told | --fixed] [--new]
import { appendFileSync, mkdirSync } from 'node:fs';
import { parseArgs } from 'node:util';
import * as Sentry from '@sentry/node';
import { MODELS, runAgent } from './agent.js';
import { facts } from './facts.js';
import { startSite } from './site.js';
import { NEW_TASKS, TASKS, TEN_MINUTES } from './tasks.js';

const { values: opt } = parseArgs({ options: { model: { type: 'string' }, task: { type: 'string' }, together: { type: 'string', default: '4' }, fixed: { type: 'boolean' }, told: { type: 'boolean' }, new: { type: 'boolean' } } });
const version = opt.fixed ? 'fixed' : opt.told ? 'told' : 'before';
const chosen = MODELS[opt.model];
if (!chosen) { console.error(`Pick a model: --model ${Object.keys(MODELS).join(' or ')}`); process.exit(1); }
if (!process.env[chosen.key] || !process.env.SENTRY_DSN) { console.error('A key is missing. Run: npm run doctor'); process.exit(1); }
const queue = opt.task ? [...TASKS, ...NEW_TASKS, TEN_MINUTES].filter((t) => t.id === opt.task) : [...(opt.new ? NEW_TASKS : TASKS)];
if (!queue.length) { console.error(`No task called ${opt.task}`); process.exit(1); }

mkdirSync('runs', { recursive: true });
const file = `runs/${new Date().toISOString().replace(/[:.]/g, '-')}-${opt.model}.jsonl`;

async function one(task) {
  const site = await startSite(task.outage);
  const base = { task: task.id, kind: task.kind, minutes: task.minutes, model: opt.model, version };
  try {
    const run = await runAgent({ model: chosen.model(), prompt: task.prompt.replace('{url}', site.url), page: site.url, name: `${task.id} ${opt.model}`, attributes: base, version, truth: site.truth });
    const line = { ...base, ...run, truth: site.truth, label: null };
    appendFileSync(file, `${JSON.stringify(line)}\n`);
    const f = facts(line);
    console.log(`${task.id}: ${f.looks} looks in ${f.ranFor} s, longest gap ${f.longestGap} s${f.overlapped ? ', overlapped' : ''}`);
  } catch (error) {
    Sentry.captureException(error);
    appendFileSync(file, `${JSON.stringify({ ...base, error: String(error.message ?? error) })}\n`);
    console.error(`${task.id}: failed, ${error.message}`);
  } finally { site.stop(); }
}

// Each run has its own page and its own trace. Starts are ten seconds apart to stay inside free limits.
const together = Math.min(Math.max(1, Number(opt.together) || 1), queue.length);
await Promise.all(Array.from({ length: together }, async (_, i) => {
  await new Promise((done) => setTimeout(done, i * 10_000));
  while (queue.length) await one(queue.shift());
}));
await Sentry.flush(5000);
console.log(`Saved to ${file}`);
