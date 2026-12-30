import { Router } from 'express';
import { getDbMode } from '../config/db.js';
import { Dish } from '../models/Dish.js';
import { memoryStore } from '../data/memoryStore.js';
import { requireAdmin } from '../middleware/auth.js';

const router = Router();

function matchesFilters(dish, query) {
  const { search, category, region, diet, spiceLevel, availableOnly, featured } = query;

  if (search) {
    const q = String(search).trim().toLowerCase();
    const hay = `${dish.name} ${dish.teluguName || ''} ${dish.description} ${dish.region} ${dish.category} ${(dish.tags || []).join(' ')}`.toLowerCase();
    if (!hay.includes(q)) return false;
  }

  if (category && category !== 'All') {
    if (dish.category.toLowerCase() !== String(category).toLowerCase()) return false;
  }

  if (region && region !== 'All') {
    if (dish.region.toLowerCase() !== String(region).toLowerCase()) return false;
  }

  if (diet && diet !== 'all') {
    if (diet === 'veg' && !dish.isVeg) return false;
    if (diet === 'nonveg' && (dish.isVeg || dish.isSeafood)) return false;
    if (diet === 'seafood' && !dish.isSeafood) return false;
  }

  if (spiceLevel !== undefined && spiceLevel !== '' && spiceLevel !== 'all') {
    const s = Number(spiceLevel);
    if (!Number.isNaN(s) && Number(dish.spiceLevel) < s) return false;
  }

  if (availableOnly === 'true' && !dish.available) return false;
  if (featured === 'true' && !dish.featured) return false;

  return true;
}

router.get('/', async (req, res) => {
  try {
    const mode = getDbMode();
    if (mode === 'mongodb') {
      const all = await Dish.find().sort({ featured: -1, createdAt: 1 }).lean();
      const filtered = all.filter((d) => matchesFilters(d, req.query));
      return res.json({ mode, count: filtered.length, dishes: filtered });
    }
    const filtered = memoryStore.dishes.filter((d) => matchesFilters(d, req.query));
    return res.json({ mode, count: filtered.length, dishes: filtered });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to load dishes', details: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const mode = getDbMode();
    if (mode === 'mongodb') {
      const dish = await Dish.findById(id).lean();
      if (!dish) return res.status(404).json({ error: 'Dish not found' });
      return res.json({ mode, dish });
    }
    const dish = memoryStore.dishes.find((d) => d._id === id || d.slug === id);
    if (!dish) return res.status(404).json({ error: 'Dish not found' });
    return res.json({ mode, dish });
  } catch (err) {
    return res.status(400).json({ error: 'Invalid dish identifier' });
  }
});

router.post('/', requireAdmin, async (req, res) => {
  try {
    const { name, teluguName, category, region, description, price, isVeg, isSeafood, spiceLevel, image, featured, available } = req.body;
    if (!name || !category || !region || !description || price === undefined) {
      return res.status(400).json({ error: 'name, category, region, description, and price are required' });
    }
    const slug = String(name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const payload = {
      slug: `${slug}-${Date.now().toString(36)}`,
      name: String(name).trim(),
      teluguName: String(teluguName || '').trim(),
      category,
      region,
      description: String(description).trim(),
      price: Number(price),
      isSamplePrice: true,
      isVeg: Boolean(isVeg),
      isSeafood: Boolean(isSeafood),
      spiceLevel: Math.min(5, Math.max(0, Number(spiceLevel ?? 2))),
      image: image || '/images/andhra-meals.jpg',
      featured: Boolean(featured),
      available: available !== false,
      tags: req.body.tags || [],
    };

    const mode = getDbMode();
    if (mode === 'mongodb') {
      const dish = await Dish.create(payload);
      return res.status(201).json({ mode, dish });
    }
    const newDish = {
      _id: memoryStore.makeId('dish'),
      ...payload,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    memoryStore.dishes.unshift(newDish);
    return res.status(201).json({ mode, dish: newDish });
  } catch (err) {
    return res.status(400).json({ error: 'Failed to create dish', details: err.message });
  }
});

router.patch('/:id', requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const allowed = ['name', 'teluguName', 'category', 'region', 'description', 'price', 'isSamplePrice', 'isVeg', 'isSeafood', 'spiceLevel', 'image', 'featured', 'available', 'tags'];
    const updates = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    }

    const mode = getDbMode();
    if (mode === 'mongodb') {
      const dish = await Dish.findByIdAndUpdate(id, updates, { new: true, runValidators: true }).lean();
      if (!dish) return res.status(404).json({ error: 'Dish not found' });
      return res.json({ mode, dish });
    }
    const idx = memoryStore.dishes.findIndex((d) => d._id === id || d.slug === id);
    if (idx === -1) return res.status(404).json({ error: 'Dish not found' });
    memoryStore.dishes[idx] = {
      ...memoryStore.dishes[idx],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    return res.json({ mode, dish: memoryStore.dishes[idx] });
  } catch (err) {
    return res.status(400).json({ error: 'Failed to update dish', details: err.message });
  }
});

router.delete('/:id', requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const mode = getDbMode();
    if (mode === 'mongodb') {
      const deleted = await Dish.findByIdAndDelete(id).lean();
      if (!deleted) return res.status(404).json({ error: 'Dish not found' });
      return res.json({ mode, deleted: true, id });
    }
    const idx = memoryStore.dishes.findIndex((d) => d._id === id || d.slug === id);
    if (idx === -1) return res.status(404).json({ error: 'Dish not found' });
    memoryStore.dishes.splice(idx, 1);
    return res.json({ mode, deleted: true, id });
  } catch (err) {
    return res.status(400).json({ error: 'Failed to delete dish', details: err.message });
  }
});

export default router;
