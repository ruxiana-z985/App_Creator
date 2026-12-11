import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import { EventIngestStore, IngestBatchRequestSchema } from './src/server/eventIngestStore';

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

function timingSafeCompare(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function verifyRequestPin(req: express.Request): { ok: true } | { ok: false; status: number; reason: string } {
  const envPin = process.env.FACILITATOR_PIN?.trim() ?? '';
  if (envPin.length < 4) {
    return { ok: true }; // When FACILITATOR_PIN is unset, station runs in offline/local-PIN mode
  }
  const headerPin =
    typeof req.headers['x-facilitator-pin'] === 'string'
      ? req.headers['x-facilitator-pin'].trim()
      : '';
  const bodyPin = typeof req.body?.pin === 'string' ? req.body.pin.trim() : '';
  const candidate = headerPin || bodyPin;
  if (!candidate || !timingSafeCompare(candidate, envPin)) {
    return { ok: false, status: 401, reason: 'INVALID_PIN' };
  }
  return { ok: true };
}

async function startServer() {
  const app = express();
  const eventIngestStore = new EventIngestStore();

  app.use(express.json({ limit: '64kb' }));

  // Minimal facilitator PIN verification against process.env.FACILITATOR_PIN (zero student PII stored on server)
  app.get('/api/facilitator/status', (_req, res) => {
    const envPin = process.env.FACILITATOR_PIN?.trim() ?? '';
    res.json({
      envPinConfigured: envPin.length >= 4,
      serverStudentData: false,
    });
  });

  app.post('/api/facilitator/verify', (req, res) => {
    const envPin = process.env.FACILITATOR_PIN?.trim() ?? '';
    if (envPin.length < 4) {
      res.status(409).json({
        ok: false,
        reason: 'ENV_PIN_UNCONFIGURED',
      });
      return;
    }
    const candidate = typeof req.body?.pin === 'string' ? req.body.pin.trim() : '';
    if (!candidate || !timingSafeCompare(candidate, envPin)) {
      res.status(401).json({ ok: false, reason: 'INVALID_PIN' });
      return;
    }
    res.json({ ok: true });
  });

  // Same-app idempotent event ingestion endpoint (Stage 10 — zero third-party analytics SDKs)
  app.post('/api/events/ingest', (req, res) => {
    const parsed = IngestBatchRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        ok: false,
        reason: 'INVALID_EVENT_PAYLOAD',
        issues: parsed.error.issues.slice(0, 5).map((i) => ({
          path: i.path.join('.'),
          message: i.message,
        })),
      });
      return;
    }
    const result = eventIngestStore.ingestBatch(parsed.data.events);
    res.json(result);
  });

  // Aggregate-only summary for facilitator station verification (small-n protected & PIN-gated)
  app.get('/api/events/summary', (req, res) => {
    const auth = verifyRequestPin(req);
    if (!auth.ok) {
      res.status(auth.status).json({ ok: false, reason: auth.reason });
      return;
    }
    const rawMinN = Number(req.query.minN ?? 5);
    const minN = Number.isInteger(rawMinN) && rawMinN >= 2 && rawMinN <= 100 ? rawMinN : 5;
    res.json({
      ok: true,
      ...eventIngestStore.getAggregateSummary(minN),
    });
  });

  // Retention sweeper endpoint (default 90 days — NEEDS ORGANISATIONAL APPROVAL; PIN-gated)
  app.post('/api/events/retention-sweep', (req, res) => {
    const auth = verifyRequestPin(req);
    if (!auth.ok) {
      res.status(auth.status).json({ ok: false, reason: auth.reason });
      return;
    }
    const rawDays = Number(req.body?.retentionDays ?? 90);
    const retentionDays =
      Number.isInteger(rawDays) && rawDays >= 1 && rawDays <= 3650 ? rawDays : 90;
    const sweep = eventIngestStore.runRetentionSweep({ retentionDays });
    res.json({ ok: true, ...sweep });
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(import.meta.dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output missing. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Gursha Grade 7 Studio listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
