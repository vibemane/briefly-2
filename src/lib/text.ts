export function normalizeWhitespace(s: string) {
  return s
    .replace(/\r/g, '')
    .replace(/[\t ]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function splitSentences(text: string): string[] {
  const cleaned = text
    .replace(/\n+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return [];

  // Simple sentence splitter that works decently for EN/CZ.
  const parts = cleaned.split(/(?<=[\.!\?])\s+(?=[A-ZÁČĎÉĚÍŇÓŘŠŤÚŮÝŽ0-9])/g);
  return parts.map((p) => p.trim()).filter(Boolean);
}

export function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .split(/\s+/)
    .filter((t) => t.length >= 3);
}

const STOP = new Set([
  // a tiny bilingual-ish stop list
  'the','and','for','with','that','this','from','into','over','then','than','are','was','were','you','your','our','their','they','will','can','could','should','would','have','has','had',
  'který','která','které','kterou','jsou','byl','byla','byli','byly','bude','může','mohou','máme','mají','aby','proto','tento','tahle','tato','tím','tímto','včetně','nebo','také','tak','jako','když','kde','kdo','co','proč','jak'
]);

export function termFreq(tokens: string[]) {
  const m = new Map<string, number>();
  for (const t of tokens) {
    if (STOP.has(t)) continue;
    m.set(t, (m.get(t) ?? 0) + 1);
  }
  return m;
}
