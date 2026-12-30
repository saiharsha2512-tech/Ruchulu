import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import { getDbInfo } from './config/db.js';
import { getConfig } from './config/env.js';
import {
  csrfProtection,
  generalApiLimiter,
  safeRequestLogger,
  securityHeaders,
} from './middleware/security.js';
import adminRouter from './routes/admin.js';
import authRouter from './routes/auth.js';
import contactRouter from './routes/contact.js';
import dishesRouter from './routes/dishes.js';
import ordersRouter from './routes/orders.js';
import regionsRouter from './routes/regions.js';
import reservationsRouter from './routes/reservations.js';

export function createApp() {
  const cfg = getConfig();
  const app = express();

  app.set('trust proxy', 1);
  app.use(securityHeaders);
  app.use(safeRequestLogger);
  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin) return callback(null, true);
        if (cfg.allowedOrigins.includes(origin)) return callback(null, true);
        return callback(null, false);
      },
      credentials: true,
    })
  );
  app.use(cookieParser());
  app.use(
    express.json({
      limit: '1mb',
      verify: (req, _res, buf) => {
        if (req.originalUrl?.includes('/razorpay/webhook')) {
          req.rawBody = buf;
        }
      },
    })
  );
  app.use('/api', generalApiLimiter, csrfProtection);

  app.get('/api/health', (_req, res) => {
    const db = getDbInfo();
    res.json({
      status: 'ok',
      service: 'RUCHULU REST API',
      mode: db.mode,
      databaseConnected: db.connected,
      databaseName: db.databaseName,
      razorpayConfigured: cfg.razorpay.configured,
      adminConfigured: cfg.admin.configured,
      emailConfigured: cfg.email.configured,
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api/auth', authRouter);
  app.use('/api/admin', adminRouter);
  app.use('/api/dishes', dishesRouter);
  app.use('/api/orders', ordersRouter);
  app.use('/api/reservations', reservationsRouter);
  app.use('/api/contact', contactRouter);
  app.use('/api/regions', regionsRouter);

  app.use((_req, res) => {
    res.status(404).json({ error: 'Endpoint not found' });
  });

  app.use((err, _req, res, _next) => {
    if (err?.type === 'entity.parse.failed') {
      return res.status(400).json({ error: 'Invalid JSON request body.' });
    }
    if (process.env.NODE_ENV !== 'test') {
      console.error('[API Error]', err?.message || err);
    }
    return res.status(500).json({ error: 'Internal server error' });
  });

  return app;
}
