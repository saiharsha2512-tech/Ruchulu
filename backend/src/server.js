import 'dotenv/config';
import { createApp } from './app.js';
import { connectDatabase, getDbMode } from './config/db.js';
import { getConfig } from './config/env.js';

async function bootstrap() {
  const cfg = getConfig(); // Refuses startup in production if required security env vars are missing
  await connectDatabase(); // Refuses fallback to memory store in production
  const app = createApp();
  app.listen(cfg.port, () => {
    console.log(
      `[RUCHULU API] Listening on http://localhost:${cfg.port} (env: ${cfg.env}, mode: ${getDbMode()}, razorpay: ${cfg.razorpay.configured ? 'configured' : 'test/unavailable'})`
    );
  });
}

bootstrap().catch((err) => {
  console.error(err?.message || err);
  process.exit(1);
});
