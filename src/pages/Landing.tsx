import { Link } from 'react-router-dom';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Dropzone } from '../components/Dropzone';

export default function Landing() {
  return (
    <>
      <section className="section">
        <div className="container">
          <div className="grid grid-2" style={{ alignItems: 'center' }}>
            <div style={{ display: 'grid', gap: 14 }}>
              <h1 className="h1">Turn long documents into an action plan in minutes.</h1>
              <p className="p">
                Upload a PDF or DOCX. Get a summary, decisions/risks, and tasks you can export to Markdown (and later Notion/Jira).
              </p>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
                <Link to="/app">
                  <Button variant="primary">Try it in your browser</Button>
                </Link>
                <a href="#pricing">
                  <Button variant="secondary">See pricing</Button>
                </a>
                <span className="small">
                  No sign-up for the demo. Tip: press <code className="kbd">T</code> in the app to load a sample.
                </span>
              </div>
            </div>

            <Card className="" >
              <div style={{ padding: 18 }}>
                <div style={{ fontWeight: 900, fontSize: 14, color: 'var(--muted)' }}>Instant demo</div>
                <div style={{ marginTop: 10 }}>
                  <Dropzone
                    hint="Drop a PDF/DOCX/TXT here — it will open the demo app"
                    onFile={() => {
                      // Landing is static; we push users to /app for parsing.
                      window.location.href = '/app';
                    }}
                  />
                </div>
                <div style={{ marginTop: 12 }} className="small">
                  The included demo summarizer runs locally (no API keys needed). You can optionally plug in OpenAI later.
                </div>
              </div>
            </Card>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="grid grid-3">
            {[
              {
                title: 'Summary modes',
                body: 'Executive, bullets, email recap, or meeting notes.'
              },
              {
                title: 'Decisions & risks',
                body: 'Pulls out likely decisions, concerns, and open questions.'
              },
              {
                title: 'Tasks you can act on',
                body: 'Extracts next steps and formats them as checklists.'
              },
              {
                title: 'Exports',
                body: 'Copy to clipboard or download Markdown.'
              },
              {
                title: 'Works with PDF/DOCX',
                body: 'Parses content directly in your browser.'
              },
              {
                title: 'Soft UI look',
                body: 'Clean cards, subtle depth, and calm typography.'
              }
            ].map((f) => (
              <Card key={f.title}>
                <div style={{ padding: 18, display: 'grid', gap: 8 }}>
                  <div style={{ fontWeight: 900, letterSpacing: '-0.02em' }}>{f.title}</div>
                  <div className="p" style={{ fontSize: 14 }}>
                    {f.body}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section id="pricing" className="section">
        <div className="container">
          <div style={{ display: 'grid', gap: 14, marginBottom: 14 }}>
            <h2 className="h2">Pricing</h2>
            <p className="p">This is a demo UI — pricing is placeholder copy you can tweak.</p>
          </div>

          <div className="grid grid-3">
            {[{
              name: 'Free',
              price: '$0',
              items: ['3 docs/day', 'Local summary', 'Markdown export']
            },{
              name: 'Pro',
              price: '$12',
              items: ['Unlimited docs', 'History', 'Team exports']
            },{
              name: 'Team',
              price: '$29',
              items: ['Workspaces', 'Roles', 'SSO (soon)']
            }].map((p) => (
              <Card key={p.name}>
                <div style={{ padding: 18, display: 'grid', gap: 10 }}>
                  <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
                    <div style={{ fontWeight: 950, fontSize: 16 }}>{p.name}</div>
                    <div style={{ fontWeight: 950, fontSize: 22, letterSpacing: '-0.02em' }}>{p.price}<span className="small">/mo</span></div>
                  </div>
                  <hr className="soft" />
                  <ul style={{ margin: 0, paddingLeft: 18, color: 'var(--muted)', fontWeight: 650, lineHeight: 1.7 }}>
                    {p.items.map((i) => <li key={i}>{i}</li>)}
                  </ul>
                  <div style={{ marginTop: 6 }}>
                    <Link to="/app">
                      <Button variant={p.name === 'Pro' ? 'primary' : 'secondary'} style={{ width: '100%', justifyContent: 'center' }}>
                        Try demo
                      </Button>
                    </Link>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          <div style={{ marginTop: 18 }} className="small">
            Built for quick iteration: swap the local summarizer with your API of choice.
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingBottom: 70 }}>
        <div className="container">
          <Card>
            <div style={{ padding: 18, display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
              <div>
                <div style={{ fontWeight: 950 }}>Ready to try it?</div>
                <div className="p" style={{ fontSize: 14 }}>Open the app and drop a document.</div>
              </div>
              <Link to="/app"><Button variant="primary">Open /app</Button></Link>
            </div>
          </Card>
        </div>
      </section>
    </>
  );
}
