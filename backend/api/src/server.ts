import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { connectMongoDb, getDbStatus } from './config/db.js';
import { apiRouter } from './routes/apiRoutes.js';

const PORT = Number(process.env.PORT ?? 4000);
const MONGODB_URI = process.env.MONGODB_URI ?? '';
const MONGODB_DB_NAME = process.env.MONGODB_DB_NAME ?? 'eretailms_saas';
const CORS_ORIGINS = (process.env.CORS_ORIGIN ?? 'http://localhost:3001,http://127.0.0.1:3001')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

const app = express();

app.use(helmet());
app.use(cors({ origin: CORS_ORIGINS, credentials: true }));
app.use(express.json({ limit: '1mb' }));

app.get('/health', (_req, res) => {
  res.json({ ok: true, service: 'eretailms-saas-api', mongodb: getDbStatus() });
});

app.use('/api/v1', apiRouter);

app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  const message = err instanceof Error ? err.message : 'Internal server error';
  res.status(400).json({ ok: false, error: message });
});

async function start() {
  try {
    await connectMongoDb(MONGODB_URI, MONGODB_DB_NAME);
    console.log(`[API] MongoDB Atlas connected (${MONGODB_DB_NAME})`);
  } catch (err) {
    console.error('[API] MongoDB connection failed:', err instanceof Error ? err.message : err);
  }

  app.listen(PORT, '127.0.0.1', () => {
    console.log(`[API] eRetailMS backend listening on http://127.0.0.1:${PORT}`);
  });
}

start();
