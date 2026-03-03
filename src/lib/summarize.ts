import { splitSentences, termFreq, tokenize } from './text';

export type SummaryMode = 'executive' | 'bullets' | 'email' | 'meeting';
export type SummaryLength = 'short' | 'medium' | 'detailed';

export type SummarizeResult = {
  summaryBullets: string[];
  decisionsAndRisks: { type: 'decision' | 'risk' | 'question'; text: string }[];
  tasks: { text: string; confidence: 'high' | 'medium' | 'low' }[];
};

function pickTopSentences(text: string, k: number) {
  const sents = splitSentences(text);
  if (sents.length <= k) return sents;

  const tf = termFreq(tokenize(text));
  const scored = sents.map((s) => {
    const toks = tokenize(s);
    let score = 0;
    for (const t of toks) score += (tf.get(t) ?? 0);
    // prefer medium length sentences
    const len = Math.max(8, Math.min(30, toks.length));
    score = score / len;
    return { s, score };
  });

  scored.sort((a, b) => b.score - a.score);
  const top = scored.slice(0, k);
  // keep original order
  const set = new Set(top.map((t) => t.s));
  return sents.filter((s) => set.has(s)).slice(0, k);
}

function bulletize(sentences: string[]) {
  return sentences
    .map((s) => s.replace(/^[-•\s]+/, '').trim())
    .filter(Boolean);
}

function extractSignals(text: string) {
  const lines = text.split(/\n+/).map((l) => l.trim()).filter(Boolean);

  const signals: { type: 'decision' | 'risk' | 'question'; text: string }[] = [];

  const decisionRe = /(we\s+will|we\s+decided|decision|approve|approved|go\s+with|move\s+forward|implement|ship|launch|vybrali\s+jsme|rozhodli\s+jsme|schvalujeme|spustíme|nasadíme)/i;
  const riskRe = /(risk|issue|blocker|concern|problem|threat|security|privacy|gdpr|compliance|downtime|latency|bug|failure|riziko|problém|hrozba|bezpečnost|soukromí|gdpr|výpadek|latence|chyba)/i;
  const questionRe = /(\?$|open\s+question|unknown|needs\s+clarification|to\s+be\s+confirmed|otázka|nejasné|upřesnit|potvrdit)/i;

  for (const l of lines) {
    if (l.length < 10) continue;
    if (decisionRe.test(l)) signals.push({ type: 'decision', text: l });
    else if (riskRe.test(l)) signals.push({ type: 'risk', text: l });
    else if (questionRe.test(l)) signals.push({ type: 'question', text: l });
    if (signals.length >= 16) break;
  }

  // fallback: scan sentences too
  if (signals.length < 6) {
    const sents = splitSentences(text);
    for (const s of sents) {
      if (s.length < 18) continue;
      if (decisionRe.test(s)) signals.push({ type: 'decision', text: s });
      else if (riskRe.test(s)) signals.push({ type: 'risk', text: s });
      else if (questionRe.test(s)) signals.push({ type: 'question', text: s });
      if (signals.length >= 16) break;
    }
  }

  // dedupe
  const seen = new Set<string>();
  return signals.filter((x) => {
    const k = x.type + '|' + x.text.toLowerCase();
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

function extractTasks(text: string) {
  const lines = text
    .split(/\n+/)
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(0, 400);

  const tasks: { text: string; confidence: 'high' | 'medium' | 'low' }[] = [];

  const startsWithVerb = /^(create|build|add|remove|fix|update|review|send|draft|schedule|decide|define|prepare|deploy|test|measure|analyze|write|design|implement|refactor|audit|follow\s+up|call|email|meet|set\s+up|vypracovat|připravit|poslat|zavolat|dopsat|upravit|opravit|nasadit|změřit|analyzovat|navrhnout|implementovat)\b/i;
  const taskMarkers = /\b(todo|action\s+item|next\s+step|follow\s+up|assign|due|úkol|další\s+krok|akce)\b/i;
  const checkbox = /^\s*(\[ \]|\[x\]|- \[ \]|- \[x\]|•|-)\s+/i;

  for (const l of lines) {
    if (l.length < 10) continue;

    if (checkbox.test(l)) {
      tasks.push({ text: l.replace(checkbox, '').trim(), confidence: 'high' });
      continue;
    }

    if (taskMarkers.test(l)) {
      tasks.push({ text: l, confidence: 'medium' });
      continue;
    }

    if (startsWithVerb.test(l)) {
      tasks.push({ text: l, confidence: 'medium' });
      continue;
    }

    if (/\b(should|need\s+to|must|ensure|make\s+sure|je\s+potřeba|musíme|měli\s+bychom)\b/i.test(l)) {
      tasks.push({ text: l, confidence: 'low' });
    }

    if (tasks.length >= 18) break;
  }

  // dedupe
  const seen = new Set<string>();
  return tasks
    .map((t) => ({ ...t, text: t.text.replace(/^[-•\s]+/, '').trim() }))
    .filter((t) => {
      const k = t.text.toLowerCase();
      if (!k || seen.has(k)) return false;
      seen.add(k);
      return true;
    });
}

export function summarizeLocal({
  text,
  mode,
  length
}: {
  text: string;
  mode: SummaryMode;
  length: SummaryLength;
}): SummarizeResult {
  const k = length === 'short' ? 6 : length === 'medium' ? 10 : 14;
  const top = pickTopSentences(text, k);

  let bullets = bulletize(top);

  if (mode === 'email') {
    bullets = bullets.map((b) => b.replace(/\s+/g, ' '));
  }

  if (mode === 'meeting') {
    bullets = bullets.map((b) => (b.endsWith('.') ? b : b + '.'));
  }

  const decisionsAndRisks = extractSignals(text).slice(0, 10);
  const tasks = extractTasks(text).slice(0, 12);

  return {
    summaryBullets: bullets,
    decisionsAndRisks,
    tasks
  };
}
