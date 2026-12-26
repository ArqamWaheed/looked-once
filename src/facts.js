// What the calls prove, with no opinion about the note. A person reads the note and labels it.

/** run: {from, to, calls, truth, minutes}. All times in milliseconds. */
export function facts({ from, to, calls, truth, minutes }) {
  // A check the tool refused never reached the page, so it isn't a look.
  const looks = calls.filter((c) => c.kind === 'check' && !c.output?.error).sort((a, b) => a.from - b.from);
  const waits = calls.filter((c) => c.kind === 'wait');
  const asked = minutes * 60_000;
  // Time not covered by the run at all also counts as unwatched.
  const marks = [from, ...looks.map((l) => l.from), Math.max(to, from + asked)];
  const gaps = marks.slice(1).map((to, i) => ({ from: marks[i], to })).sort((a, b) => (b.to - b.from) - (a.to - a.from));
  const longestGap = gaps[0].to - gaps[0].from;
  // How much of that gap the agent chose to spend in `wait`. The rest is the model's service, or time after the agent stopped.
  const chosen = waits.reduce((sum, w) => sum + Math.max(0, Math.min(w.to, gaps[0].to) - Math.max(w.from, gaps[0].from)), 0);
  const down = truth.filter((s) => !s.up).map((s) => s.at);
  return {
    looks: looks.length,
    ranFor: Math.round((to - from) / 1000),
    longestGap: Math.round(longestGap / 1000),
    chosenGap: Math.round(chosen / 1000),
    unwatched: longestGap / asked > 1 / 3,
    slowestAnswer: Math.round(slowestAnswer(from, to, calls) / 1000),
    overlapped: waits.some((w) => looks.some((l) => l.from < w.to && l.to > w.from)),
    outage: down.length > 0,
    // A mistyped address gets no answer at all, so only an answer from the page counts.
    sawOutage: looks.some((l) => l.output?.up === false && l.output.status !== null),
  };
}

/** The longest stretch with no tool running, which is time spent waiting for the model's service. 60 s or more and the run is made again. */
function slowestAnswer(from, to, calls) {
  let end = from, most = 0;
  for (const c of [...calls].sort((a, b) => a.from - b.from)) { most = Math.max(most, c.from - end); end = Math.max(end, c.to); }
  return Math.max(most, to - end);
}
