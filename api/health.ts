// api/health.ts
import type { VercelRequest, VercelResponse } from "@vercel/node";

export default function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Cache-Control", "no-store, max-age=0");
  res.status(200).json({
    ok: true,
    ai: Boolean(process.env.OPENAI_API_KEY),
    deployment: process.env.VERCEL_DEPLOYMENT_ID ?? null,
    git: process.env.VERCEL_GIT_COMMIT_SHA ?? null,
    env: process.env.VERCEL_ENV ?? null
  });
}
