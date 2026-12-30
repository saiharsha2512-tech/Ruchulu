import { describe, expect, it } from 'vitest';
import { ANDHRA_REGIONS, DISH_CATEGORIES, SAMPLE_DISHES, SAMPLE_REGIONS } from '@/lib/sampleData';

describe('RUCHULU Catalogue Integrity', () => {
  it('preserves all 42 Andhra dishes across 7 categories and 5 regions', () => {
    expect(SAMPLE_DISHES.length).toBe(42);
    expect(DISH_CATEGORIES.filter((c) => c !== 'All').length).toBe(7);
    expect(ANDHRA_REGIONS.filter((r) => r !== 'All').length).toBe(5);
    expect(SAMPLE_REGIONS.length).toBe(5);
  });

  it('marks sample prices clearly and assigns valid spice levels & images', () => {
    for (const dish of SAMPLE_DISHES) {
      expect(dish.isSamplePrice).toBe(true);
      expect(dish.price).toBeGreaterThan(0);
      expect(dish.spiceLevel).toBeGreaterThanOrEqual(0);
      expect(dish.spiceLevel).toBeLessThanOrEqual(5);
      expect(dish.image.startsWith('/images/')).toBe(true);
    }
  });

  it('contains key signature Andhra dishes', () => {
    const names = SAMPLE_DISHES.map((d) => d.name);
    for (const required of [
      'Andhra Meals',
      'Gongura Mutton',
      'Kodi Vepudu',
      'Nellore Chepala Pulusu',
      'Gutti Vankaya',
      'Pesarattu',
      'Pootharekulu',
      'Majjiga',
      'Panakam',
    ]) {
      expect(names).toContain(required);
    }
  });
});
