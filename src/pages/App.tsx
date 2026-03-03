import { useEffect, useMemo, useState } from 'react';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Chip } from '../components/Chip';
import { Dropzone } from '../components/Dropzone';
import { SelectField, TextArea } from '../components/Field';
import { parseFile, type ParsedDoc } from '../lib/parse';
import { summarizeLocal, type SummaryLength, type SummaryMode, type SummarizeResult } from '../lib/summarize';
import { downloadText, toMarkdown } from '../lib/exports';
import { normalizeWhitespace } from '../lib/text';

const SAMPLE_TEXT = `Project Brief — Internal

We will launch a private beta next month to validate retention. The decision is to focus on the onboarding flow first.

Risks: GDPR compliance needs confirmation. Performance on large PDFs may be slow.

Action items:
- Draft onboarding checklist and send to the team.
- Set up tracking for activation and week-1 retention.
- Review privacy policy with legal.

Open questions?
Who owns the integration with Notion and Jira? What is the deadline for the beta landing page?`;

function pill(tag: string) {
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        border: '1px solid var(--border)',
        padding: '4px 10px',
        borderRadius: 999,
        background: 'rgba(255,255,255,0.65)',
        boxShadow: 'var(--shadow-2)',
        fontWeight: 800,
        fontSize: 12,
        color: 'var(--muted)'
      }}
    >
      {tag}
    </span>
  );
}

export default function AppPage() {
  const [doc, setDoc] = useState<ParsedDoc | null>(null);
  const [rawText, setRawText] = useState('');
  const [mode, setMode] = useState<SummaryMode>('executive');
  const [length, setLength] = useState<SummaryLength>('medium');
  const [result, setResult] = useState<SummarizeResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [aiAvailable, setAiAvailable] = useState<boolean | null>(null);
  const [useAI, setUseAI] = useState(false);

  const title = doc?.title || 'Pasted text';

  const hasText = useMemo(() => normalizeWhitespace(rawText).length > 0, [rawText]);

  async function handleFile(file: File) {
    setBusy(true);
    setResult(null);
    try {
      const parsed = await parseFile(file);
      setDoc(parsed);
      setRawText(parsed.text);
      setToast(`Loaded ${file.name}`);
    } catch (e: any) {
      setToast(e?.message ?? 'Failed to parse file');
    } finally {
      setBusy(false);
    }
  }

  async function run() {
    const text = normalizeWhitespace(rawText);
    if (!text) {
      setToast('Add some text or upload a document first.');
      return;
    }
    setBusy(true);
    setResult(null);

    try {
      if (useAI) {
        const ctrl = new AbortController();
        const timeout = setTimeout(() => ctrl.abort(), 30_000);
        const resp = await fetch('/api/summarize', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text, title, mode, length }),
          signal: ctrl.signal
        });
        clearTimeout(timeout);

        const data = await resp.json().catch(() => ({}));
        if (!resp.ok) {
          throw new Error(data?.error || 'Failed to generate');
        }
        setResult(data.result as SummarizeResult);
      } else {
        // simulate a tiny delay so UI feels responsive
        await new Promise((r) => setTimeout(r, 80));
        const r = summarizeLocal({ text, mode, length });
        setResult(r);
      }
    } catch (e: any) {
      setToast(e?.message ?? 'Failed to generate');
      // If AI fails, fall back to local so the demo still works.
      if (useAI) {
        const r = summarizeLocal({ text, mode, length });
        setResult(r);
        setToast('AI failed — fell back to local summarizer');
      }
    } finally {
      setBusy(false);
    }
  }

  function loadSample() {
    setDoc({ title: 'Sample brief', text: SAMPLE_TEXT });
    setRawText(SAMPLE_TEXT);
    setToast('Loaded sample');
  }

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    // Detect whether the deployment has AI enabled.
    fetch('/api/health')
      .then((r) => r.json())
      .then((d) => {
        const ok = Boolean(d?.ai);
        setAiAvailable(ok);
        setUseAI(ok);
      })
      .catch(() => {
        setAiAvailable(false);
        setUseAI(false);
      });
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 't') loadSample();
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'enter') run();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [rawText, mode, length]);

  return (
    <section className="section" style={{ paddingTop: 26, paddingBottom: 70 }}>
      <div className="container" style={{ display: 'grid', gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
          <div style={{ display: 'grid', gap: 6 }}>
            <div style={{ fontWeight: 950, fontSize: 20, letterSpacing: '-0.02em' }}>Demo app</div>
            <div className="small">
              Upload a file or paste text. Press <code className="kbd">⌘/Ctrl</code> + <code className="kbd">Enter</code> to run. Press <code className="kbd">T</code> for sample.
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <Button
              variant={useAI ? 'primary' : 'secondary'}
              onClick={() => {
                if (aiAvailable) {
                  setUseAI((v) => {
                    const next = !v;
                    setToast(next ? 'AI enabled' : 'AI disabled');
                    return next;
                  });
                } else {
                  setToast('AI is not configured on this deployment');
                }
              }}
              disabled={busy || aiAvailable === null}
              title={aiAvailable ? 'Toggle AI mode' : 'Set OPENAI_API_KEY on the server to enable'}
            >
              {aiAvailable === null ? 'Checking…' : aiAvailable ? (useAI ? 'AI: On' : 'AI: Off') : 'AI: Unavailable'}
            </Button>
            <Button variant="secondary" onClick={loadSample} disabled={busy}>
              Load sample
            </Button>
            <Button variant="primary" onClick={run} disabled={busy || !hasText}>
              {busy ? 'Working…' : 'Generate'}
            </Button>
          </div>
        </div>

        <div className="grid grid-2" style={{ alignItems: 'start' }}>
          <Card>
            <div style={{ padding: 18, display: 'grid', gap: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
                <div style={{ display: 'grid', gap: 6 }}>
                  <div style={{ fontWeight: 950, letterSpacing: '-0.02em' }}>Input</div>
                  <div className="small">{doc ? `Loaded: ${doc.title}` : 'No document loaded yet.'}</div>
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                  {pill(mode)}
                  {pill(length)}
                </div>
              </div>

              <Dropzone onFile={handleFile} />

              <div style={{ display: 'grid', gap: 10 }}>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <Chip label="Executive" active={mode === 'executive'} onClick={() => setMode('executive')} />
                  <Chip label="Bullets" active={mode === 'bullets'} onClick={() => setMode('bullets')} />
                  <Chip label="Email recap" active={mode === 'email'} onClick={() => setMode('email')} />
                  <Chip label="Meeting notes" active={mode === 'meeting'} onClick={() => setMode('meeting')} />
                </div>

                <SelectField
                  label="Length"
                  value={length}
                  onChange={(v) => setLength(v as any)}
                  options={[
                    { value: 'short', label: 'Short' },
                    { value: 'medium', label: 'Medium' },
                    { value: 'detailed', label: 'Detailed' }
                  ]}
                />

                <TextArea
                  label="Paste / edit text"
                  value={rawText}
                  onChange={setRawText}
                  placeholder="Paste text here…"
                />

                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'space-between' }}>
                  <Button
                    variant="danger"
                    onClick={() => {
                      setDoc(null);
                      setRawText('');
                      setResult(null);
                      setToast('Cleared');
                    }}
                    disabled={busy}
                  >
                    Clear
                  </Button>
                  <Button variant="secondary" onClick={run} disabled={busy || !hasText}>
                    Generate
                  </Button>
                </div>
              </div>
            </div>
          </Card>

          <div style={{ display: 'grid', gap: 16 }}>
            <Card>
              <div style={{ padding: 18, display: 'grid', gap: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
                  <div style={{ fontWeight: 950, letterSpacing: '-0.02em' }}>Output</div>
                  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                    <Button
                      variant="secondary"
                      disabled={!result}
                      onClick={async () => {
                        if (!result) return;
                        const md = toMarkdown(title, result);
                        await navigator.clipboard.writeText(md);
                        setToast('Copied Markdown');
                      }}
                    >
                      Copy
                    </Button>
                    <Button
                      variant="secondary"
                      disabled={!result}
                      onClick={() => {
                        if (!result) return;
                        const md = toMarkdown(title, result);
                        downloadText(`${title.replace(/\W+/g, '_')}.md`, md);
                        setToast('Downloaded');
                      }}
                    >
                      Download .md
                    </Button>
                  </div>
                </div>

                {!result ? (
                  <div className="p" style={{ fontSize: 14 }}>
                    Generate to see results. {useAI ? 'This deployment uses an AI backend.' : 'This demo uses a local heuristic summarizer.'}
                  </div>
                ) : (
                  <div className="grid" style={{ gap: 12 }}>
                    <Card>
                      <div style={{ padding: 14, display: 'grid', gap: 8 }}>
                        <div style={{ fontWeight: 950 }}>Summary</div>
                        <ul style={{ margin: 0, paddingLeft: 18, color: 'var(--muted)', fontWeight: 650, lineHeight: 1.6 }}>
                          {result.summaryBullets.map((b, i) => (
                            <li key={i}>{b}</li>
                          ))}
                        </ul>
                      </div>
                    </Card>

                    <Card>
                      <div style={{ padding: 14, display: 'grid', gap: 8 }}>
                        <div style={{ fontWeight: 950 }}>Decisions / Risks / Questions</div>
                        {result.decisionsAndRisks.length === 0 ? (
                          <div className="small">(none detected)</div>
                        ) : (
                          <ul style={{ margin: 0, paddingLeft: 18, color: 'var(--muted)', fontWeight: 650, lineHeight: 1.6 }}>
                            {result.decisionsAndRisks.map((d, i) => (
                              <li key={i}>
                                <strong style={{ color: 'var(--text)' }}>
                                  {d.type === 'decision' ? 'Decision' : d.type === 'risk' ? 'Risk' : 'Question'}:
                                </strong>{' '}
                                {d.text}
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </Card>

                    <Card>
                      <div style={{ padding: 14, display: 'grid', gap: 8 }}>
                        <div style={{ fontWeight: 950 }}>Tasks</div>
                        {result.tasks.length === 0 ? (
                          <div className="small">(none detected)</div>
                        ) : (
                          <ul style={{ margin: 0, paddingLeft: 18, color: 'var(--muted)', fontWeight: 650, lineHeight: 1.6 }}>
                            {result.tasks.map((t, i) => (
                              <li key={i}>
                                {t.text} <span className="small">(confidence: {t.confidence})</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </Card>
                  </div>
                )}
              </div>
            </Card>
          </div>
        </div>
      </div>

      {toast ? <div className="toast">{toast}</div> : null}
    </section>
  );
}
