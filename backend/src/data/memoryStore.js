import crypto from 'node:crypto';
import { seedDishes } from './seedDishes.js';

const clone = (v) => JSON.parse(JSON.stringify(v));

class MemoryStore {
  constructor() {
    this.dishes = seedDishes.map((d, idx) => ({
      _id: `sample-${idx + 1}-${d.slug}`,
      ...clone(d),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }));
    this.orders = [
      {
        _id: 'sample-order-1',
        orderNumber: 'RCH-1001',
        customerName: 'Ananya Rao (Sample)',
        phone: '+91 98480 00001',
        email: 'ananya.sample@example.com',
        orderType: 'delivery',
        address: 'Road No. 12, Banjara Hills, Hyderabad',
        notes: 'Extra gongura pachadi please',
        items: [
          { dishId: 'sample-1-andhra-meals', name: 'Andhra Meals', price: 340, quantity: 2, isVeg: true },
          { dishId: 'sample-10-kodi-vepudu', name: 'Kodi Vepudu', price: 380, quantity: 1, isVeg: false },
        ],
        subtotal: 1060,
        tax: 53,
        deliveryFee: 0,
        total: 1113,
        status: 'confirmed',
        paymentMethod: 'pay_at_restaurant',
        paymentStatus: 'unpaid',
        isTestOrder: true,
        createdAt: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
      },
    ];
    this.reservations = [];
    this.messages = [];
  }

  makeId(prefix = 'id') {
    return `${prefix}-${crypto.randomBytes(4).toString('hex')}`;
  }
}

export const memoryStore = new MemoryStore();
