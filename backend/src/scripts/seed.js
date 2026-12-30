import 'dotenv/config';
import mongoose from 'mongoose';
import { Dish } from '../models/Dish.js';
import { seedDishes } from '../data/seedDishes.js';

async function runSeed() {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) {
    console.error('Please set MONGODB_URI in backend/.env before running npm run seed.');
    process.exit(1);
  }

  await mongoose.connect(uri);
  let upserted = 0;
  for (const dish of seedDishes) {
    await Dish.findOneAndUpdate({ slug: dish.slug }, dish, { upsert: true, new: true });
    upserted += 1;
  }
  console.log(`Seeded ${upserted} RUCHULU dishes into MongoDB.`);
  await mongoose.disconnect();
}

runSeed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
