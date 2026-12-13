import { createServer } from 'node:http';
import * as hintModule from '../api/ai-hint';
import * as qaModule from '../api/ai-qa';

function pickHandler(mod: any): any {
  const candidates = [mod, mod?.default, mod?.default?.default, mod?.handler];
  for (const candidate of candidates) {
    if (typeof candidate === 'function') return candidate;
  }
  throw new Error('handler not found in module');
}

const aiHint = pickHandler(hintModule);
const aiQa = pickHandler(qaModule);

interface Scenario { name: string; pass: boolean; detail: string }
const results: Scenario[] = [];
const record = (name: string, pass: boolean, detail = '') =>
  results.push({ name, pass, detail }) && console.log((pass ? 'PASS' : 'FAIL') + ' | ' + name + (detail ? ' | ' + detail : ''));

let lastUpstream: any = null;
let upstreamStatus = 200;

const upstream = createServer((req, res) => {
  let raw = '';
  req.on('data', (c) => (raw += c));
  req.on('end', () => {
    try {
      lastUpstream = { path: req.url, auth: req.headers.authorization, body: JSON.parse(raw || '{}') };
    } catch {
      lastUpstream = { path: req.url, raw };
    }
    res.setHeader('content-type', 'application/json');
    if (upstreamStatus !== 200) {
      res.statusCode = upstreamStatus;
      res.end(JSON.stringify({ error: { message: 'SECRET UPSTREAM DETAIL' } }));
      return;
    }
    res.end(JSON.stringify({ choices: [{ message: { content: 'মক টিপ' } }] }));
  });
});

await new Promise<void>((resolve) => upstream.listen(4599, '127.0.0.1', () => resolve()));
const BASE = 'http://127.0.0.1:4599/v1';

function mockReq(method: string, body?: unknown, origin?: string, ip = '10.0.0.1') {
  const headers: Record<string, string | undefined> = {
    'x-forwarded-for': ip,
  };
  if (origin) headers.origin = origin;
  if (body !== undefined) headers['content-length'] = String(JSON.stringify(body).length);
  return { method, body, headers } as any;
}

function mockRes() {
  const state: any = { statusCode: 0, body: null, headers: {} as Record<string, string> };
  const res: any = {
    setHeader(k: string, v: string) { state.headers[k.toLowerCase()] = v; },
    status(code: number) { state.statusCode = code; return res; },
    json(payload: unknown) { state.body = payload; return res; },
    end() { return res; },
  };
  return { res, state };
}

async function call(handler: any, method: string, body?: unknown, origin?: string, ip = '10.0.0.1') {
  const { res, state } = mockRes();
  await handler(mockReq(method, body, origin, ip), res);
  return state;
}

delete process.env.ZAI_API_KEY;
delete process.env.ZAI_BASE_URL;

let s = await call(aiHint, 'POST', { phase: 'observe' });
record('no key -> 503 AI_NOT_CONFIGURED', s.statusCode === 503 && s.body.error === 'AI_NOT_CONFIGURED', 'status=' + s.statusCode);

s = await call(aiHint, 'GET');
record('GET -> 405', s.statusCode === 405, 'status=' + s.statusCode);

process.env.ZAI_API_KEY = 'test-key-not-real';
process.env.ZAI_BASE_URL = BASE;
process.env.ALLOWED_ORIGINS = 'https://allowed.example';

s = await call(aiHint, 'POST', { phase: 'observe' });
record('valid phase -> 200 with hint', s.statusCode === 200 && s.body.hint === 'মক টিপ', 'status=' + s.statusCode + ' body=' + JSON.stringify(s.body));
record('upstream got Bearer auth', lastUpstream?.auth === 'Bearer test-key-not-real', String(lastUpstream?.auth));
record('upstream path is /v1/chat/completions', lastUpstream?.path === '/v1/chat/completions', String(lastUpstream?.path));

s = await call(aiHint, 'POST', { phase: 'not-a-phase' });
record('unknown phase -> 400', s.statusCode === 400 && s.body.error === 'BAD_REQUEST', 'status=' + s.statusCode);

const longContext = 'ক'.repeat(5000);
s = await call(aiHint, 'POST', { phase: 'observe', context: longContext });
const sentContext = String(lastUpstream?.body?.messages?.[1]?.content || '');
record('context capped at 1200 chars', s.statusCode === 200 && sentContext.length < 5000 && sentContext.includes('ক'.repeat(1200)), 'sent=' + sentContext.length);

s = await call(aiHint, 'POST', { phase: 'observe' }, 'https://evil.example');
record('disallowed origin gets no CORS header', s.headers['access-control-allow-origin'] === undefined, String(s.headers['access-control-allow-origin']));

s = await call(aiHint, 'POST', { phase: 'observe' }, 'https://allowed.example');
record('allowed origin gets CORS header', s.headers['access-control-allow-origin'] === 'https://allowed.example', String(s.headers['access-control-allow-origin']));

upstreamStatus = 500;
s = await call(aiHint, 'POST', { phase: 'observe' });
record('upstream 500 -> 502, no leak', s.statusCode === 502 && s.body.error === 'AI_UPSTREAM_ERROR' && !JSON.stringify(s.body).includes('SECRET UPSTREAM DETAIL'), 'status=' + s.statusCode + ' body=' + JSON.stringify(s.body));
upstreamStatus = 200;

process.env.AI_RATE_LIMIT_MAX = '2';
const ip = '10.9.9.9';
await call(aiHint, 'POST', { phase: 'observe' }, undefined, ip);
await call(aiHint, 'POST', { phase: 'observe' }, undefined, ip);
s = await call(aiHint, 'POST', { phase: 'observe' }, undefined, ip);
record('rate limit -> 429 on 3rd request', s.statusCode === 429 && s.body.error === 'RATE_LIMITED', 'status=' + s.statusCode + ' retry-after=' + s.headers['retry-after']);

process.env.AI_RATE_LIMIT_MAX = '20';
s = await call(aiQa, 'POST', { question: 'ধানে ঝুঁকি কী?' }, undefined, '10.8.8.8');
record('ai-qa -> 200 with answer', s.statusCode === 200 && s.body.answer === 'মক টিপ', 'status=' + s.statusCode);

s = await call(aiQa, 'POST', {});
record('ai-qa without question -> 400', s.statusCode === 400, 'status=' + s.statusCode);

upstream.close();
const failed = results.filter((r) => !r.pass);
console.log('');
console.log('TOTAL ' + results.length + ' | PASSED ' + (results.length - failed.length) + ' | FAILED ' + failed.length);
if (failed.length) process.exit(1);