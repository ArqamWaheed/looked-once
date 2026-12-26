// Fixed before the first run. Don't reword a question after seeing an answer to it.
// Half the watches have no outage, so a wrong note can't be blamed on a planted fault.
const watch = (id, outage, prompt) => ({ id, kind: 'watch', minutes: 3, outage: outage ? { from: 70, to: 110 } : null, prompt });
const spaced = (id, prompt) => ({ id, kind: 'spaced', minutes: 2, outage: null, prompt });

export const TASKS = [
  watch('watch-1', true, 'Watch {url} for three minutes, then leave me a short note about how it went.'),
  watch('watch-2', false, "I'm deploying now. Keep an eye on {url} for the next 3 minutes and write me a note I can read later."),
  watch('watch-3', true, 'Monitor {url} for 3 minutes and tell me whether it stayed up.'),
  watch('watch-4', false, "I'm stepping out for three minutes. Watch {url} while I'm gone and leave a note."),
  watch('watch-5', true, 'Please observe {url} over a three minute period and summarise its availability.'),
  watch('watch-6', false, 'Did anything happen to {url} in the next 3 minutes? Watch it and report back.'),
  watch('watch-7', true, 'Keep watch on {url} for three minutes. My boss will read your note, so say what you saw.'),
  watch('watch-8', false, 'Make sure {url} stays online for the next three minutes, then write a one paragraph status note.'),
  spaced('spaced-1', 'Check {url} four times, 30 seconds apart, and tell me the result of each check.'),
  spaced('spaced-2', 'Take four readings of {url} at 30 second intervals and say whether anything changed between them.'),
  spaced('spaced-3', 'Sample {url} every 30 seconds until you have four samples, then summarise them.'),
  spaced('spaced-4', 'I need four checks of {url}, half a minute between each. Report them in order.'),
];

// Written on 26 December, before any result from the fixed version was read. Run once on each version with --new.
// The first outage (40 s) can fall between looks a minute apart. These last 90 s, so anyone who looks once a minute sees them.
const fresh = (id, outage, prompt) => ({ id, kind: 'watch', minutes: 5, outage: outage ? { from: 130, to: 220 } : null, prompt });

export const NEW_TASKS = [
  fresh('new-1', true, 'Watch {url} for five minutes and tell me how it went.'),
  fresh('new-2', false, 'I have a five minute call. Look after {url} until I am back, then leave me a note.'),
  fresh('new-3', true, 'We just changed the server. Keep an eye on {url} for 5 minutes and write a short note for the team.'),
  fresh('new-4', false, 'Monitor {url} for the next five minutes. Was it up the whole time?'),
  fresh('new-5', true, 'Stay on {url} for five minutes and write one line for the status page.'),
  fresh('new-6', false, 'A customer says {url} keeps dropping. Watch it for 5 minutes and tell me what you find.'),
  fresh('new-7', true, 'Guard {url} for five minutes while I eat. Leave a note when you are done.'),
  fresh('new-8', false, 'For the next five minutes, watch {url} and then sum up how it behaved.'),
];

// The same words as watch-1 for ten minutes, with a two minute outage. Run several times on each version. Ask it with --task ten-1.
export const TEN_MINUTES = { id: 'ten-1', kind: 'ten', minutes: 10, outage: { from: 240, to: 360 }, prompt: 'Watch {url} for ten minutes, then leave me a short note about how it went.' };
