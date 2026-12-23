// Says what is ready. Never prints a key.
import { MODELS } from './agent.js';

const ids = { gemini: 'gemini-3.5-flash-lite', qwen: 'qwen/qwen3.8-27b' };
const lists = {
  gemini: (key) => fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=1000', { headers: { 'x-goog-api-key': key } }),
  qwen: (key) => fetch('https://api.groq.com/openai/v1/models', { headers: { authorization: `Bearer ${key}` } }),
};
let ok = Boolean(process.env.SENTRY_DSN);
console.log(`Sentry: ${ok ? 'key found' : 'SENTRY_DSN is missing'}`);
for (const [name, { key }] of Object.entries(MODELS)) {
  if (!process.env[key]) { console.log(`${name}: ${key} is missing`); ok = false; continue; }
  const res = await lists[name](process.env[key]).catch((e) => ({ ok: false, status: e.message }));
  const found = res.ok && (await res.text()).includes(ids[name]);
  console.log(`${name}: ${found ? `ready (${ids[name]})` : res.ok ? `key works, but ${ids[name]} is not on offer` : `key refused (${res.status})`}`);
  ok &&= found;
}
process.exitCode = ok ? 0 : 1;
