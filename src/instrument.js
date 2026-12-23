import * as Sentry from '@sentry/node';

// Prompts and notes are recorded: they're about a local test page and hold nothing private.
Sentry.init({ dsn: process.env.SENTRY_DSN, tracesSampleRate: 1, dataCollection: { genAI: { inputs: true, outputs: true } } });
