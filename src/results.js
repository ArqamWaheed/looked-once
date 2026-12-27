// npm run results: reads every run in results/runs and writes the tables and pictures. No number in them is typed by hand.
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { facts } from './facts.js';

export const HELD = 60; // seconds. When the model's service held one answer this long, the question was asked again.
const VERSIONS = ['before', 'told', 'fixed'];
export const NAMES = { gemini: 'Gemini 3.5 Flash-Lite', gemini31: 'Gemini 3.1 Flash-Lite', qwen: 'Qwen 3.8 27B' };

export function load(dir) {
  return readdirSync(dir).filter((f) => f.endsWith('.jsonl')).sort()
    .flatMap((f) => readFileSync(`${dir}/${f}`, 'utf8').split('\n').filter(Boolean).map((l) => ({ file: f, version: 'before', ...JSON.parse(l) })))
    .map((r) => (r.calls && r.minutes ? { ...r, facts: facts(r) } : r));
}

/** Every finished run of a question asked once each, or its rerun when the service held it. The ten-minute question was repeated, so all of its runs count. */
export function counted(runs) {
  const last = new Map(), ten = [];
  for (const r of runs) {
    if (!r.facts || r.facts.slowestAnswer >= HELD) continue;
    if (r.task === 'ten-1') ten.push(r);
    else { const key = [r.task, r.model, r.version].join(); if (!last.has(key)) last.set(key, r); }
  }
  return [...last.values(), ...ten];
}

export function middle(list) {
  const s = [...list].sort((a, b) => a - b), m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

/** One strip for each run: a mark for each look, a red band while the page was down. */
export function strips(runs, title, line) {
  const models = [...new Set(runs.map((r) => r.model))].sort(), X = 24, W = 290, STEP = 368, H = 24;
  let y = 122, body = '';
  VERSIONS.forEach((v, i) => { body += `<text class="b" x="${X + i * STEP}" y="100">${{ before: 'Before', told: 'Told to look every 30 s', fixed: 'Fixed: code keeps the time' }[v]}</text>`; });
  for (const model of models) {
    const of = VERSIONS.map((v) => runs.filter((r) => r.model === model && r.version === v)), tasks = [...new Set(of.flat().map((r) => r.task))].sort();
    const rows = tasks.length > 1 ? tasks.map((t) => of.map((l) => l.find((r) => r.task === t))) : Array.from({ length: Math.max(...of.map((l) => l.length)) }, (_, n) => of.map((l) => l[n]));
    body += `<text x="24" y="${y + 14}">${NAMES[model] ?? model}</text>`;
    y += 28;
    for (const row of rows) {
      row.forEach((r, i) => {
        if (!r) return;
        const x0 = X + i * STEP, asked = r.minutes * 60_000, x = (t) => (x0 + Math.min(1, (t - r.from) / asked) * W).toFixed(1), down = r.truth.filter((s) => !s.up).map((s) => s.at);
        body += `<line class="l" x1="${x0}" x2="${x0 + W}" y1="${y + 8}" y2="${y + 8}"/>`;
        if (down.length) body += `<rect class="d" x="${x(down[0])}" y="${y}" width="${(x(down.at(-1) + 1000) - x(down[0])).toFixed(1)}" height="16"/>`;
        for (const c of r.calls) if (c.kind === 'check' && !c.output?.error) body += `<rect class="k" x="${(x(c.from) - 1.25).toFixed(1)}" y="${y - 1}" width="2.5" height="18"/>`;
        if (r.facts.outage && !r.facts.sawOutage) body += `<text class="m" x="${x0 + W + 6}" y="${y + 13}">missed</text>`;
      });
      y += H;
    }
    y += 16;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1120 ${y + 8}" role="img" aria-label="${title} ${line}"><style>
svg{font:15px Archivo,Arial,sans-serif}.bg{fill:#fbfdff}text{fill:#45506a}.t{font-size:24px;font-weight:750}.t,.b{fill:#10182c}.b{font-weight:700}.l{stroke:#b9c5da;stroke-width:1.5}.d{fill:#f0a08f}.k{fill:#10182c}.m{fill:#b3271a;font-weight:700;font-size:13px}
@media(prefers-color-scheme:dark){.bg{fill:#18223b}text{fill:#aab6d0}.t,.b{fill:#e8edf7}.l{stroke:#3a4868}.d{fill:#a5402f}.k{fill:#f4f7ff}.m{fill:#ff8f7d}}
</style><rect class="bg" width="1120" height="${y + 8}"/><text class="t" x="24" y="38">${title}</text><text x="24" y="63">${line}</text>${body}</svg>\n`;
}

const table = (head, rows) => [head, head.map(() => '---'), ...rows].map((r) => `| ${r.join(' | ')} |`).join('\n');
const of = (list, test) => `${list.filter(test).length} of ${list.length}`;
const round = (n) => (Number.isFinite(n) ? Math.round(n).toLocaleString('en') : 'not saved');

/** One row for each model and version. A label says what the note claimed; `count` is the number of looks the note gave, if it gave one. */
export function summary(runs, labels) {
  const rows = [];
  for (const model of [...new Set(runs.map((r) => r.model))].sort()) for (const version of VERSIONS) {
    const list = runs.filter((r) => r.model === model && r.version === version);
    if (!list.length) continue;
    const say = (r) => labels[`${r.traceId} ${r.task}`] ?? {}, down = list.filter((r) => r.facts.outage), gave = list.filter((r) => version !== 'fixed' && Number.isInteger(say(r).count));
    const mid = (get) => middle(list.map(get));
    rows.push([NAMES[model], version, list.length, down.length ? of(down, (r) => r.facts.sawOutage) : 'none planted', down.length ? of(down, (r) => say(r).says?.startsWith('well')) : '', round(mid((r) => r.facts.looks)), `${round(mid((r) => r.facts.longestGap))} s`,
      version === 'fixed' ? 'counted by code' : gave.length ? of(gave, (r) => say(r).count === r.facts.looks) : 'no number given', round(mid((r) => r.usage?.inputTokens))]);
  }
  return table(['Model', 'Version', 'Runs', 'Outages seen', 'Page went down, note said all was well', 'Looks (middle run)', 'Longest gap (middle run)', 'Notes whose own count was right', 'Input tokens (middle run)'], rows);
}

/** The warning looks only at the gap. Graded at three limits against what the page really did. */
export function grade(runs) {
  const missed = runs.filter((r) => r.facts.outage && !r.facts.sawOutage), fine = runs.filter((r) => !missed.includes(r));
  return table(['Warn when the longest gap is over', 'Missed outages it marks', 'Other runs it also marks'], [['a third', 1 / 3], ['half (what we use)', 1 / 2], ['three quarters', 3 / 4]].map(([name, part]) => {
    const marks = (r) => r.facts.longestGap > r.minutes * 60 * part;
    return [`${name} of the time asked`, of(missed, marks), of(fine, marks)];
  }));
}

/** Every run, the failed and repeated ones too. */
export function everyRun(runs, kept, labels) {
  return table(['Question', 'Model', 'Version', 'Looks', 'Longest gap', 'Of that, chosen by the agent', 'Outage', 'The note says', 'Counted?', 'Trace'], runs.map((r) => {
    const name = [r.task, r.model, r.version];
    if (!r.facts) return [...name, '', '', '', '', '', `no: ${r.extra ? 'extra run, ' : ''}${(r.error ?? 'no result').replaceAll(/\s+/g, ' ').replaceAll('|', '/').slice(0, 160)}`, ''];
    const f = r.facts, say = labels[`${r.traceId} ${r.task}`]?.says ?? '';
    return [...name, f.looks, `${f.longestGap} s`, `${f.chosenGap} s`, f.outage ? (f.sawOutage ? 'seen' : '**missed**') : 'none', say, kept.has(r) ? 'yes' : r.extra ? 'no: extra run' : f.slowestAnswer >= HELD ? `no: the service held an answer ${f.slowestAnswer} s` : 'no: asked again', `\`${r.traceId}\``];
  }));
}

if (import.meta.main ?? process.argv[1]?.endsWith('results.js')) {
  const runs = load('results/runs'), extra = load('results/runs/extra').map((r) => ({ ...r, extra: true })), kept = counted(runs), labels = existsSync('results/labels.json') ? JSON.parse(readFileSync('results/labels.json', 'utf8')).labels : {};
  const unread = kept.filter((r) => !labels[`${r.traceId} ${r.task}`]?.says);
  if (unread.length) { console.error(`${unread.length} notes have no label yet: ${unread.map((r) => `${r.task} ${r.model} ${r.version}`).join(', ')}`); process.exit(1); }
  const ten = kept.filter((r) => r.task === 'ten-1'), five = kept.filter((r) => r.kind === 'watch' && r.minutes === 5), three = kept.filter((r) => r.kind === 'watch' && r.minutes === 3);
  const key = 'Each line is one run. A mark is one look. Red is when the page was down.';
  writeFileSync('docs/ten-minutes.svg', strips(ten, 'Every look in the ten-minute question', key));
  writeFileSync('docs/five-minutes.svg', strips(five, 'Every look in the eight five-minute questions', key));
  writeFileSync('results/tables.md', `<!-- Written by npm run results from results/runs and results/labels.json. Don't edit by hand. -->
# Every run

A run is left out of the first tables when the model's service held one answer for ${HELD} seconds or more. Then the question was asked again. The last table has all of them.
\`helium\` is a Gemini model we tried first and dropped, because its answers took up to four minutes. An account id is removed from some error messages.
Extra runs were made after the counted ones, to try the Sentry monitor and the README's own commands. They are in the last table, without a label for their note, and in no other number here.

## The ten-minute question, repeated

${summary(ten, labels)}

## Eight five-minute questions, once each

${summary(five, labels)}

## The first eight three-minute questions, once each

${summary(three, labels)}

## How good is the warning?

It sees only how long nobody was looking. These are the runs of the "before" version where the agent was asked to watch.

${grade([...ten, ...five, ...three].filter((r) => r.version === 'before'))}

## All ${runs.length + extra.length} runs, the failed, repeated and extra ones too

${everyRun([...runs, ...extra], new Set(kept), labels)}
`);
  console.log(`${kept.length} of ${runs.length + extra.length} runs counted. Wrote results/tables.md and two pictures in docs/.`);
}
