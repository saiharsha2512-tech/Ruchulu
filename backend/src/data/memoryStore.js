import crypto from 'node:crypto';
import { seedDishes } from './seedDishes.js';

const clone = (v) => JSON.parse(JSON.stringify(v));
const sha256 = (s) => crypto.createHash('sha256').update(String(s)).digest('hex');

class MemoryStore {
  constructor() {
    this.reset();
  }

  reset() {
    const now = new Date().toISOString();
    this.dishes = seedDishes.map((d, idx) => ({
      _id: `sample-${idx + 1}-${d.slug}`,
      ...clone(d),
      createdAt: now,
      updatedAt: now,
    }));
    this.customers = [];
    this.orders = [
      {
        _id: 'sample-order-1',
        orderNumber: 'RCH-100100',
        trackingTokenHash: sha256('sample-demo-tracking-token-do-not-use-in-prod'),
        customerId: null,
        customerName: 'Ananya Rao (Sample)',
        phone: '+91 98480 00001',
        email: 'ananya.sample@example.com',
        orderType: 'delivery',
        address: 'Road No. 12, Banjara Hills, Hyderabad',
        notes: 'Extra gongura pachadi please',
        items: [
          {
            dishId: 'sample-1-andhra-meals',
            slug: 'andhra-meals',
            name: 'Andhra Meals',
            price: 340,
            quantity: 2,
            isVeg: true,
          },
          {
            dishId: 'sample-10-kodi-vepudu',
            slug: 'kodi-vepudu',
            name: 'Kodi Vepudu',
            price: 380,
            quantity: 1,
            isVeg: false,
          },
        ],
        subtotal: 1060,
        tax: 53,
        deliveryFee: 0,
        total: 1113,
        status: 'confirmed',
        statusHistory: [
          { status: 'pending', note: 'Order received', at: new Date(Date.now() - 1000 * 60 * 50).toISOString() },
          { status: 'confirmed', note: 'Accepted by kitchen', at: new Date(Date.now() - 1000 * 60 * 40).toISOString() },
        ],
        paymentMethod: 'pay_at_restaurant',
        paymentStatus: 'unpaid',
        razorpayOrderId: '',
        razorpayPaymentId: '',
        razorpaySignatureVerified: false,
        processedWebhookEventIds: [],
        cancelledAt: null,
        isTestOrder: true,
        createdAt: new Date(Date.now() - 1000 * 60 * 50).toISOString(),
      },
    ];
    this.reservations = [];
    this.messages = [
      {
        _id: 'sample-msg-1',
        name: 'Prasad Varma (Sample)',
        email: 'prasad.sample@example.com',
        phone: '+91 98480 00009',
        subject: 'Private Event / Catering',
        message: 'Enquiring about a banana-leaf lunch setup for 25 family guests next month.',
        status: 'unread',
        adminNotes: '',
        createdAt: new Date(Date.now() - 1000 * 60 * 180).toISOString(),
      },
    ];
  }

  makeId(prefix = 'id') {
    return `${prefix}-${crypto.randomBytes(6).toString('hex')}`;
  }
}

export const memoryStore = new MemoryStore();
