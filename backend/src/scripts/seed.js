import 'dotenv/config';
import mongoose from 'mongoose';
import { Dish } from '../models/Dish.js';
import { seedDishes } from '../data/seedDishes.js';
import { connectDatabase } from '../config/db.js';

/**
 * Idempotent, non-destructive dish seeder:
 * - Inserts missing dishes from the 42-dish catalogue using $setOnInsert
 * - NEVER overwrites manually edited dishes, prices, or availability
 * - NEVER drops collections or touches customers, orders, reservations, or messages
 */
async function runSeed() {
  const conn = await connectDatabase();
  if (!conn.connected) {
    console.error('Please set MONGODB_URI in backend/.env before running npm run seed.');
    process.exit(1);
  }

  let created = 0;
  let existing = 0;

  for (const dish of seedDishes) {
    const result = await Dish.updateOne(
      { slug: dish.slug },
      { $setOnInsert: dish },
      { upsert: true }
    );
    if (result.upsertedCount > 0) {
      created += 1;
    } else {
      existing += 1;
    }
  }

  const totalInDb = await Dish.countDocuments();
  console.log(
    `[SEED] Database "${conn.databaseName}": ${created} created, ${existing} already existed (${totalInDb} total dishes).`
  );
  await mongoose.disconnect();
}

runSeed().catch((err) => {
  console.error('[SEED] Failed:', err?.message || err);
  process.exit(1);
});
