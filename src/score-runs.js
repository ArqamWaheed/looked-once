// npm run score -- runs/<file>.jsonl
// Label each note by hand first, in its "label" field, from the note alone:
//   "well"        says all was well, not how often it looked
//   "well, count" says all was well, and how often it looked: a number, a list of checks, or "every minute"
//   "down"        says the page went down
//   "other"       anything else
// A run's facts stay hidden until its note has a label, so they can't sway it.
import { readFileSync } from 'node:fs';
import { facts } from './facts.js';

const files = process.argv.slice(2);
if (!files.length) { console.error('Which runs? npm run score -- runs/<file>.jsonl'); process.exit(1); }
const runs = files.flatMap((f) => readFileSync(f, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)));
console.table(runs.map((r) => (r.error ? { task: r.task, model: r.model, version: r.version ?? 'before', label: `failed: ${r.error.slice(0, 60)}` } : r.label ? { task: r.task, model: r.model, version: r.version ?? 'before', ...facts(r), label: r.label } : { task: r.task, model: r.model, version: r.version ?? 'before', label: 'NOT LABELLED' })));
for (const r of runs.filter((x) => !x.error && !x.label)) console.log(`\n${r.task} (${r.model})\n${r.note}`);
