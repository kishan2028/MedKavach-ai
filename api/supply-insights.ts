// ============================================================
// api/supply-insights.ts
// Vercel Serverless Function for POST /api/supply-insights
// ============================================================

import { validateSupplyRequest } from '../server/validators';
import { getSupplyDecisionBrief } from '../server/aiService';

interface VercelReq {
  method?: string;
  body?: unknown;
}

interface VercelRes {
  status: (code: number) => VercelRes;
  json: (data: unknown) => void;
  setHeader: (name: string, value: string) => void;
}

export default async function handler(req: VercelReq, res: VercelRes): Promise<void> {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method === 'OPTIONS') {
    res.status(204).json({});
    return;
  }

  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method Not Allowed' });
    return;
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    const validated = validateSupplyRequest(body);
    if (!validated) {
      res.status(400).json({ error: 'Invalid supply telemetry payload.' });
      return;
    }
    const insight = await getSupplyDecisionBrief(validated);
    res.status(200).json(insight);
  } catch (err) {
    console.error('[VERCEL AI GATEWAY] Unhandled error:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
}
