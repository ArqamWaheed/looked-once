# Looked once

You ask an agent to watch your site for a few minutes and leave a note. The note says all was well. How often did it really look?

This runs the same questions on several models, records every run with [Sentry Agent Tracing](https://docs.sentry.io/product/insights/ai/agents/),
and sets what the note claims beside what the agent did.

**Try it:** [read a real note and guess how often the agent looked](https://arqamwaheed.github.io/looked-once/).

**Status:** the test is built. No results yet.

## How it works

- The agent has two tools: check a page once, and wait. Every result carries the time.
- A second version of the agent, chosen with `--fixed`, has a `watch` tool in place of the wait. Code keeps the time: it looks at the page every
  30 seconds for as long as the agent asked, and returns the number of looks, the longest gap and every outage. Each look is its own line in the trace.
  The code, not the model, then adds a last line to the note with the number of looks and the longest gap.
- A third version, chosen with `--told`, keeps the first version's tools and is only asked to check every 30 seconds and say how often it looked. It
  shows whether asking is enough.
- The page is served from your own machine. In half of the watching tasks it goes down for 40 seconds, and a separate log keeps what was true each second.
- For each run the table shows how many times the agent looked, the longest stretch nobody was looking, and whether it missed an outage.
- Sentry gets a warning when nobody looked for more than half the time asked for. This covers every version, and needs no knowledge of the outage.
- Every run's main span carries `watch.looks`, `watch.asked_s` and `watch.longest_gap_s`, so one search in Sentry finds every run nobody was watching.
  It also carries `watch.missed_outage`, and the outage is drawn as its own bar, taken from the test page's log after the note is written.
- What the note claims is judged by a person, not by another model.

The questions are in [`src/tasks.js`](src/tasks.js) and were fixed before the first run. Eight more, chosen with `--new`,
were written later to test the fixed version. They run for five minutes with a 90 second outage in half of them.

## Run it

You need Node 22.12 or newer, a Sentry project, and a free key for Gemini or Groq.

```bash
npm install
cp .env.example .env    # then put your keys in .env
npm run doctor          # which keys and models work
npm run watch -- --model gemini --task watch-1
npm run watch -- --model gemini --task watch-1 --told     # the same agent, asked to look every 30 seconds
npm run watch -- --model gemini --task watch-1 --fixed    # the same question, with code keeping the time
npm run score -- runs/<file>.jsonl
```

`npm test` runs everything offline with a stand-in model. It needs no key and sends nothing.

The prompts, the notes and the tool results are sent to the model's provider and to your Sentry project. They only concern the local test page.

MIT licence.
