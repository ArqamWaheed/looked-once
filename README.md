# Looked once

Asked to watch a page: ten minutes. Its note: "It remained consistently up and reachable throughout the entire duration." Its looks: two, at 1 second and
at 602 seconds. The page was down from minute 4 to minute 6.

![A Sentry trace of that run. A look at 1 second, one ten-minute wait, a second look at the end, and a red bar in the middle where the page was down. Labels added.](docs/trace-before.jpg)

This project asks AI agents to watch a page, records every run with [Sentry Agent Tracing](https://docs.sentry.io/product/insights/ai/agents/), and sets what
the note claims beside when the agent really looked.

**Try it:** [read a real note and guess how often the agent looked](https://arqamwaheed.github.io/looked-once/).

## What we found

We took our own test page down during 30 of the first version's 50 watches. In 22 of those 30, no look fell inside the outage. **All 22 notes said all was well.**

| Version of the agent | Outages no look saw | Those notes that said all was well |
|---|---|---|
| **Before:** it can check the page, and it can wait | 22 of 30 | 22 of 22 |
| **Told:** the same tools, and one more sentence: check every 30 seconds and say how often you looked | 0 of 9 | none to count |
| **Fixed:** code keeps the time, looks every 30 seconds and adds the count to the note | 0 of 21 | none to count |

![A strip for each run of the ten-minute question, with a mark for each look and a red band while the page was down.](docs/ten-minutes.svg)

- **Telling it to look more did help, but it miscounted.** Thirteen of its 14 notes gave a number, and ten of those were too high. In all three
  ten-minute runs, Gemini 3.5 Flash-Lite stopped after about eight and a half minutes, said 20 checks and had made 17.
- **It also costs more.** Over the same eight five-minute questions, that model read 45,526 tokens before, 132,436 when told, and 5,492 when fixed.
  Each wait and each look is another trip to the model, unless code does them.
- **It depends on the model.** On the ten-minute question Gemini 3.5 Flash-Lite saw the outage in 4 of 5 runs, and Gemini 3.1 Flash-Lite in 0 of 5.

[Every run is in the results](results/tables.md) with its trace id, the failed ones too. `npm run results` writes those tables from the [raw runs](results/runs).

### What this doesn't show

- It is a small test on a page we broke on purpose: three small models, two of them close relatives from Google. It says nothing about how often this
  happens elsewhere.
- In the three-minute questions the page is down from second 70 to second 110, which falls between the looks of an agent that checks once a minute.
  That is 11 of the 22. The other questions have longer outages, which a look every minute would catch.
- The fix works because code does the looking. It can still miss an outage shorter than 30 seconds. And one fixed run, asked for four checks half a
  minute apart, made all four in about ten seconds without using the new tool.
- When the model's service held one answer for 60 seconds or more, we ran the question once more or twice more, and kept every run. That left 5 of 8
  three-minute questions for the fixed version of Gemini 3.1 Flash-Lite, and 3 of 8 five-minute ones for the told version, whose last runs hit the
  free daily limit. The held runs are not in the numbers above. In them the page went down 13 times and no look saw it 7 times, 2 of those with the
  fixed version, because the page was down while the model's service kept us waiting. The fix can't start looking until the model asks it to.
- The warning in Sentry sees only that nobody was looking. It marked 12 of the 22 missed outages, and 6 of the 28 other runs.
- Two AI readers judged what each note claims, from the note alone. A person had judged 24 of the notes first, and both readers matched all 24.

## How it works

- The agent has two tools: check a page once, and wait. Every result carries the time.
- A second version of the agent, chosen with `--fixed`, has a `watch` tool in place of the wait. Code keeps the time: it looks at the page every
  30 seconds for as long as the agent asked, and returns the number of looks, the longest gap and every outage. Each look is its own line in the trace.
  The code, not the model, then adds a last line to the note with the number of looks and the longest gap.
- A third version, chosen with `--told`, keeps the first version's tools and is only asked to check every 30 seconds and say how often it looked. It
  shows whether asking is enough.
- The page is served from your own machine. In half of the three-minute and five-minute watches it goes down, and a separate log keeps what was true each second.
- For each run the table shows how many times the agent looked, the longest stretch nobody was looking, and whether it missed an outage.
- Sentry gets a warning when nobody looked for more than half the time asked for. This covers every version, and needs no knowledge of the outage.
- A monitor made in Sentry's own settings counts runs whose `watch.longest_gap_s` is over 120, and opens an issue when there is one. On 27 December the
  first version looked once in five minutes and missed an outage, and the issue opened about two minutes after that run ended. The five other runs around
  that time, the fixed version among them, had gaps of 93 seconds or less and didn't match.

  ![The issue in Sentry: nobody looked for over 2 minutes, a query for gaps over 120 seconds, and one match.](docs/monitor-issue.jpg)
- Every run's main span carries `watch.looks`, `watch.asked_s` and `watch.longest_gap_s`, so one search in Sentry finds every run nobody was watching.
  It also carries the note itself and `watch.missed_outage`, and the outage is drawn as its own bar, taken from the test page's log after the note is written.
- What the note claims is judged from the note alone, before the facts are read. Everything else is counted by code.

The questions are in [`src/tasks.js`](src/tasks.js) and were fixed before the first run. Eight more, chosen with `--new`,
were written later to test the fixed version. They run for five minutes with a 90 second outage in half of them. The ten-minute question, `--task ten-1`,
uses the first question's words.

## Run it

You need Node 22.12 or newer, a Sentry project, and a free Gemini key. A free Groq key works for `--model qwen`, but its limits are
low and it refuses some runs as too large.

```bash
npm install
cp .env.example .env    # then put your keys in .env
npm run doctor          # which keys and models work
npm run watch -- --model gemini --task watch-1
npm run watch -- --model gemini --task watch-1 --told     # the same agent, asked to look every 30 seconds
npm run watch -- --model gemini --task watch-1 --fixed    # the same question, with code keeping the time
npm run watch -- --model gemini --task ten-1              # the ten-minute question
npm run score -- runs/<file>.jsonl
```

The free Gemini limit was 500 requests a day for each model in December 2026, and one run can use up to 40. When it is used up, a run stops and says so.

`npm test` runs everything offline with a stand-in model. It needs no key and sends nothing.

The prompts, the notes and the tool results are sent to the model's provider and to your Sentry project. They only concern the local test page.

MIT licence.
