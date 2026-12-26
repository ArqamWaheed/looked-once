import * as Sentry from '@sentry/node';

// Prompts and notes are recorded: they're about a local test page and hold nothing private.
// Each version of the agent is its own environment, so Sentry can show one at a time.
const environment = ['fixed', 'told'].find((v) => process.argv.includes(`--${v}`)) ?? 'before';
Sentry.init({ dsn: process.env.SENTRY_DSN, environment, tracesSampleRate: 1, dataCollection: { genAI: { inputs: true, outputs: true } } });
