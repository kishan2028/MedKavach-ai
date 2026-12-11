// ============================================================
// api/health.ts
// Vercel Serverless Function for GET /api/health
// ============================================================

interface VercelReq {
  method?: string;
}

interface VercelRes {
  status: (code: number) => VercelRes;
  json: (data: unknown) => void;
}

export default function handler(req: VercelReq, res: VercelRes): void {
  if (req.method !== 'GET') {
    res.status(405).json({ error: 'Method Not Allowed' });
    return;
  }
  res.status(200).json({ status: 'ok', service: 'medkavach-ai-gateway', timestamp: Date.now() });
}
