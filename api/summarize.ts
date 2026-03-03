import OpenAI from 'openai';

type SummaryMode = 'executive' | 'bullets' | 'email' | 'meeting';
type SummaryLength = 'short' | 'medium' | 'detailed';

type ReqBody = {
  text?: string;
  title?: string;
  mode?: SummaryMode;
  length?: SummaryLength;
};

type SummarizeResult = {
  summaryBullets: string[];
  decisionsAndRisks: { type: 'decision' | 'risk' | 'question'; text: string }[];
  tasks: { text: string; confidence: number }[];
};

function json(res: any, status: number, payload: any) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(payload));
}

function getIp(req: any): string {
  const xf = req.headers?.['x-forwarded-for'];
  if (typeof xf === 'string' && xf.length) return xf.split(',')[0].trim();
  return req.socket?.remoteAddress || 'unknown';
}

// Very small in-memory rate limiter (best-effort). For production at scale,
// swap for Upstash/Redis/kv.
function rateLimit(req: any, res: any, opts: { limit: number; windowMs: number }) {
  const key = getIp(req);
  const now = Date.now();
  const store: Map<string, { count: number; resetAt: number }> =
    (globalThis as any).__briefly_rl__ ?? ((globalThis as any).__briefly_rl__ = new Map());

  const cur = store.get(key);
  if (!cur || now > cur.resetAt) {
    store.set(key, { count: 1, resetAt: now + opts.windowMs });
    return true;
  }

  if (cur.count >= opts.limit) {
    const retryAfter = Math.max(1, Math.ceil((cur.resetAt - now) / 1000));
    res.setHeader('Retry-After', String(retryAfter));
    json(res, 429, { error: 'Rate limit exceeded. Please try again later.' });
    return false;
  }

  cur.count += 1;
  store.set(key, cur);
  return true;
}

function clampText(t: string, maxChars: number) {
  const s = (t || '').toString();
  if (s.length <= maxChars) return s;
  return s.slice(0, maxChars);
}

function safeParseJson(text: string): any {
  // Try strict JSON first.
  try {
    return JSON.parse(text);
  } catch {
    // Try to extract first JSON object from the response.
    const start = text.indexOf('{');
    const end = text.lastIndexOf('}');
    if (start >= 0 && end > start) {
      const chunk = text.slice(start, end + 1);
      return JSON.parse(chunk);
    }
    throw new Error('Invalid JSON');
  }
}

function normalizeResult(raw: any): SummarizeResult {
  const summaryBullets = Array.isArray(raw?.summaryBullets) ? raw.summaryBullets : [];
  const decisionsAndRisks = Array.isArray(raw?.decisionsAndRisks) ? raw.decisionsAndRisks : [];
  const tasks = Array.isArray(raw?.tasks) ? raw.tasks : [];

  return {
    summaryBullets: summaryBullets
      .map((x: any) => String(x || '').trim())
      .filter(Boolean)
      .slice(0, 20),
    decisionsAndRisks: decisionsAndRisks
      .map((x: any) => ({
        type: x?.type === 'decision' || x?.type === 'risk' || x?.type === 'question' ? x.type : 'question',
        text: String(x?.text || '').trim()
      }))
      .filter((x: any) => x.text)
      .slice(0, 20),
    tasks: tasks
      .map((x: any) => ({
        text: String(x?.text || '').trim(),
        confidence: Number.isFinite(Number(x?.confidence)) ? Math.max(0, Math.min(1, Number(x.confidence))) : 0.6
      }))
      .filter((x: any) => x.text)
      .slice(0, 30)
  };
}

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return json(res, 405, { error: 'Method not allowed' });
  }

  if (!rateLimit(req, res, { limit: 30, windowMs: 60 * 60 * 1000 })) return;

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return json(res, 501, { error: 'AI is not configured on the server (missing OPENAI_API_KEY).' });

  let body: ReqBody;
  try {
    body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body ?? {});
  } catch {
    return json(res, 400, { error: 'Invalid JSON body' });
  }

  const mode: SummaryMode = (body.mode as any) || 'executive';
  const length: SummaryLength = (body.length as any) || 'medium';
  const title = String(body.title || 'Document');
  const text = clampText(String(body.text || ''), 120_000); // ~120k chars safety cap

  if (!text.trim()) return json(res, 400, { error: 'Missing text' });

  const model = process.env.OPENAI_MODEL || 'gpt-5';
  const client = new OpenAI({ apiKey });

  const lengthGuide =
    length === 'short' ? '6 bullets max' : length === 'medium' ? '10 bullets max' : '14 bullets max';

  const modeGuide =
    mode === 'executive'
      ? 'Executive summary: crisp, outcome-focused.'
      : mode === 'bullets'
        ? 'Bullet summary: neutral, factual.'
        : mode === 'email'
          ? 'Email recap: ready to paste into an email.'
          : 'Meeting notes: add structure with short labels when useful.';

  const instructions =
    `You are Briefly, a document-to-action assistant. Return ONLY valid JSON with the exact keys: ` +
    `summaryBullets (string[]), decisionsAndRisks ({type:"decision"|"risk"|"question", text:string}[]), ` +
    `tasks ({text:string, confidence:number}[]). ` +
    `Rules: ${modeGuide} Summary must be ${lengthGuide}. ` +
    `Confidence is 0..1. Do not include markdown, code fences, or extra keys.`;

  try {
    const response = await client.responses.create({
      model,
      instructions,
      input: `TITLE: ${title}\n\nTEXT:\n${text}`
    });

    const outText = (response as any).output_text || '';
    const parsed = safeParseJson(outText);
    const normalized = normalizeResult(parsed);
    return json(res, 200, { result: normalized });
  } catch (err: any) {
    // Avoid leaking internal details.
    return json(res, 500, { error: 'Failed to generate summary.' });
  }
}
