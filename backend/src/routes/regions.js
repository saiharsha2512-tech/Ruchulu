import { Router } from 'express';
import { regionsData } from '../data/seedDishes.js';

const router = Router();

router.get('/', (_req, res) => {
  res.json({ count: regionsData.length, regions: regionsData });
});

export default router;
