// ============================================================
// api/index.ts
// Vercel Serverless Function entrypoint wrapping Express 5 app
// ============================================================

import { createApp } from '../server/app';

const app = createApp();

export default app;
