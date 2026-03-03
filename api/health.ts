export default function handler(req: any, res: any) {
  // Basic health check + tells the UI whether AI is configured.
  // Never expose secrets.
  const ai = Boolean(process.env.OPENAI_API_KEY);

  res.setHeader('Content-Type', 'application/json');
  res.status(200).send(JSON.stringify({ ok: true, ai }));
}
