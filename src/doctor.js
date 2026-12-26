// Says what is ready. Never prints a key.
import { MODELS } from './agent.js';

const lists = {
  GOOGLE_GENERATIVE_AI_API_KEY: (key) => fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=1000', { headers: { 'x-goog-api-key': key } }),
  GROQ_API_KEY: (key) => fetch('https://api.groq.com/openai/v1/models', { headers: { authorization: `Bearer ${key}` } }),
};
let ok = Boolean(process.env.SENTRY_DSN);
console.log(`Sentry: ${ok ? 'key found' : 'SENTRY_DSN is missing'}`);
for (const [name, { key, model }] of Object.entries(MODELS)) {
  if (!process.env[key]) { console.log(`${name}: ${key} is missing`); ok = false; continue; }
  const id = model().modelId;
  const res = await lists[key](process.env[key]).catch((e) => ({ ok: false, status: e.message }));
  const found = res.ok && (await res.text()).includes(id);
  console.log(`${name}: ${found ? `key works (${id})` : res.ok ? `key works, but ${id} is not on offer` : `key refused (${res.status})`}`);
  ok &&= found;
}
console.log('This does not show whether a free daily limit is used up. A run says so if it is.');
process.exitCode = ok ? 0 : 1;
