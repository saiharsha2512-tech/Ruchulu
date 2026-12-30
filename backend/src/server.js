import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { connectDatabase, getDbMode } from './config/db.js';
import adminRouter from './routes/admin.js';
import dishesRouter from './routes/dishes.js';
import ordersRouter from './routes/orders.js';
import reservationsRouter from './routes/reservations.js';
import contactRouter from './routes/contact.js';
import regionsRouter from './routes/regions.js';

const app = express();
const PORT = Number(process.env.PORT) || 5001;

app.use(
  cors({
    origin: process.env.FRONTEND_ORIGIN
      ? process.env.FRONTEND_ORIGIN.split(',').map((s) => s.trim())
      : ['http://localhost:3000', 'http://127.0.0.1:3000'],
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'RUCHULU REST API',
    mode: getDbMode(),
    razorpayConfigured: Boolean(process.env.RAZORPAY_KEY_ID),
    timestamp: new Date().toISOString(),
  });
});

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
  console.error('[API Error]', err);
  res.status(500).json({ error: 'Internal server error' });
});

connectDatabase().then(() => {
  app.listen(PORT, () => {
    console.log(`[RUCHULU API] Listening on http://localhost:${PORT} (mode: ${getDbMode()})`);
  });
});
