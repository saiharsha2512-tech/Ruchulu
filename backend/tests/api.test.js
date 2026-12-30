import crypto from 'node:crypto';
import { beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import bcrypt from 'bcryptjs';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { connectDatabase } from '../src/config/db.js';
import { loadConfig, resetConfigCache } from '../src/config/env.js';
import { memoryStore } from '../src/data/memoryStore.js';

const TEST_ADMIN_EMAIL = 'test-admin@ruchulu.local';
const TEST_ADMIN_PASS = 'Str0ngAdminPass!99';

function setupTestEnv() {
  process.env.NODE_ENV = 'test';
  process.env.ADMIN_EMAIL = TEST_ADMIN_EMAIL;
  process.env.ADMIN_PASSWORD_HASH = bcrypt.hashSync(TEST_ADMIN_PASS, 4);
  process.env.ADMIN_TOKEN_SECRET = 'a'.repeat(40);
  process.env.CUSTOMER_TOKEN_SECRET = 'b'.repeat(40);
  process.env.TABLE_CAPACITY_PER_SLOT = '10';
  delete process.env.RAZORPAY_KEY_ID;
  delete process.env.RAZORPAY_KEY_SECRET;
  delete process.env.RAZORPAY_WEBHOOK_SECRET;
  resetConfigCache();
  memoryStore.reset();
}

describe('RUCHULU API Security & Functional Suite', () => {
  beforeEach(() => {
    setupTestEnv();
  });

  it('refuses production startup when required secrets are missing', () => {
    const saved = { ...process.env };
    process.env.NODE_ENV = 'production';
    delete process.env.MONGODB_URI;
    delete process.env.ADMIN_TOKEN_SECRET;
    delete process.env.CUSTOMER_TOKEN_SECRET;
    resetConfigCache();
    assert.throws(() => loadConfig(), /Refusing to start in production mode/);
    process.env = saved;
    resetConfigCache();
  });

  it('registers, authenticates, edits profile, resets password, and never leaks passwordHash', async () => {
    const app = createApp();
    const agent = request.agent(app);

    // Reject weak password
    const weakRes = await agent.post('/api/auth/register').send({
      name: 'Sravani Test',
      email: 'sravani@example.com',
      phone: '+91 98480 12345',
      password: 'weak',
      confirmPassword: 'weak',
      termsAccepted: true,
    });
    assert.equal(weakRes.status, 400);

    // Valid registration
    const regRes = await agent.post('/api/auth/register').send({
      name: 'Sravani Test',
      email: 'sravani@example.com',
      phone: '+91 98480 12345',
      password: 'StrongPassword1',
      confirmPassword: 'StrongPassword1',
      termsAccepted: true,
    });
    assert.equal(regRes.status, 201);
    assert.equal(regRes.body.customer.email, 'sravani@example.com');
    assert.equal(regRes.body.customer.passwordHash, undefined);
    const setCookie = regRes.headers['set-cookie']?.join(';') || '';
    assert.match(setCookie, /ruchulu_customer_session=/);
    assert.match(setCookie, /HttpOnly/i);

    // Duplicate email rejected
    const dupRes = await agent.post('/api/auth/register').send({
      name: 'Sravani Dup',
      email: 'sravani@example.com',
      phone: '+91 98480 12345',
      password: 'StrongPassword1',
      confirmPassword: 'StrongPassword1',
      termsAccepted: true,
    });
    assert.equal(dupRes.status, 409);

    // Profile fetch & update
    const meRes = await agent.get('/api/auth/me');
    assert.equal(meRes.status, 200);
    assert.equal(meRes.body.customer.passwordHash, undefined);

    const updRes = await agent.patch('/api/auth/me').send({
      savedAddress: 'Plot 12, Jubilee Hills, Hyderabad',
    });
    assert.equal(updRes.status, 200);
    assert.equal(updRes.body.customer.savedAddress, 'Plot 12, Jubilee Hills, Hyderabad');

    // Customer cookie CANNOT access admin endpoints
    const adminForbidden = await agent.get('/api/admin/summary');
    assert.equal(adminForbidden.status, 401);

    // Logout clears session
    await agent.post('/api/auth/logout');
    const afterLogout = await agent.get('/api/auth/me');
    assert.equal(afterLogout.status, 401);

    // Forgot + reset password flow
    const forgotRes = await agent
      .post('/api/auth/forgot-password')
      .send({ email: 'sravani@example.com' });
    assert.equal(forgotRes.status, 200);
    assert.ok(forgotRes.body.devResetToken);

    const resetRes = await agent.post('/api/auth/reset-password').send({
      email: 'sravani@example.com',
      token: forgotRes.body.devResetToken,
      newPassword: 'NewStrongPassword2',
      confirmPassword: 'NewStrongPassword2',
    });
    assert.equal(resetRes.status, 200);

    const newLogin = await agent
      .post('/api/auth/login')
      .send({ email: 'sravani@example.com', password: 'NewStrongPassword2' });
    assert.equal(newLogin.status, 200);
  });

  it('recalculates authoritative prices server-side, secures tracking, and enforces cancellation', async () => {
    const app = createApp();

    // Tampered price/total MUST be ignored
    const orderRes = await request(app).post('/api/orders').send({
      customerName: 'Guest Diner',
      phone: '+91 98480 55555',
      email: 'guest@example.com',
      orderType: 'delivery',
      address: 'Road No. 36, Jubilee Hills, Hyderabad',
      paymentMethod: 'razorpay',
      items: [
        { dishId: 'sample-1-andhra-meals', slug: 'andhra-meals', name: 'Andhra Meals', quantity: 2, price: 1 },
      ],
      total: 2,
    });
    assert.equal(orderRes.status, 201);
    assert.equal(orderRes.body.order.subtotal, 680); // 2 * 340 from server catalogue!
    assert.equal(orderRes.body.order.tax, 34);
    assert.equal(orderRes.body.order.deliveryFee, 60);
    assert.equal(orderRes.body.order.total, 774);
    assert.equal(orderRes.body.order.paymentStatus, 'unavailable_test_mode'); // Never fake paid!
    assert.ok(orderRes.body.trackingToken);

    const { orderNumber } = orderRes.body.order;
    const { trackingToken } = orderRes.body;

    // Tracking without token rejected
    const noToken = await request(app).get(`/api/orders/track/${orderNumber}`);
    assert.equal(noToken.status, 400);

    // Wrong token rejected
    const badToken = await request(app).get(`/api/orders/track/${orderNumber}?token=wrong`);
    assert.equal(badToken.status, 404);

    // Valid token returns minimal payload with ZERO PII
    const trackOk = await request(app).get(`/api/orders/track/${orderNumber}?token=${trackingToken}`);
    assert.equal(trackOk.status, 200);
    assert.equal(trackOk.body.order.orderNumber, orderNumber);
    assert.equal(trackOk.body.order.phone, undefined);
    assert.equal(trackOk.body.order.email, undefined);
    assert.equal(trackOk.body.order.customerName, undefined);
    assert.equal(trackOk.body.order.address, undefined);

    // Guest order claiming fails without valid token, succeeds with valid token
    const custAgent = request.agent(app);
    await custAgent.post('/api/auth/register').send({
      name: 'Claimer User',
      email: 'claimer@example.com',
      phone: '+91 98480 66666',
      password: 'ClaimPassword1',
      confirmPassword: 'ClaimPassword1',
      termsAccepted: true,
    });
    const badClaim = await custAgent.post('/api/auth/orders/claim').send({
      orderNumber,
      trackingToken: 'invalid-token',
    });
    assert.equal(badClaim.status, 403);

    const okClaim = await custAgent.post('/api/auth/orders/claim').send({
      orderNumber,
      trackingToken,
    });
    assert.equal(okClaim.status, 200);

    // Cancel pending order succeeds
    const cancelRes = await custAgent.post(`/api/orders/${orderNumber}/cancel`).send({});
    assert.equal(cancelRes.status, 200);
    assert.equal(cancelRes.body.status, 'cancelled');

    // Razorpay create fails safely when unconfigured
    const rzpRes = await request(app).post('/api/orders/razorpay/create').send({
      orderNumber,
      trackingToken,
    });
    assert.equal(rzpRes.status, 503);
  });

  it('enforces reservation past-date rejection and slot capacity overbooking', async () => {
    const app = createApp();

    const pastRes = await request(app).post('/api/reservations').send({
      guestName: 'Past Guest',
      email: 'past@example.com',
      phone: '+91 98480 77777',
      date: '2020-01-01',
      time: '7:30 PM',
      partySize: 2,
    });
    assert.equal(pastRes.status, 400);

    const futureDate = '2028-05-15';
    const ok1 = await request(app).post('/api/reservations').send({
      guestName: 'Group One',
      email: 'g1@example.com',
      phone: '+91 98480 77771',
      date: futureDate,
      time: '7:30 PM',
      partySize: 8,
    });
    assert.equal(ok1.status, 201);

    // Capacity is 10 -> booking 4 more must return 409!
    const over = await request(app).post('/api/reservations').send({
      guestName: 'Group Two',
      email: 'g2@example.com',
      phone: '+91 98480 77772',
      date: futureDate,
      time: '7:30 PM',
      partySize: 4,
    });
    assert.equal(over.status, 409);
  });

  it('protects admin APIs and manages dishes, customers, and contact inbox', async () => {
    const app = createApp();

    // Unauthenticated contact submit works
    const msgRes = await request(app).post('/api/contact').send({
      name: 'Inbox Sender',
      email: 'sender@example.com',
      subject: 'Catering',
      message: 'We would love an Andhra feast for 30 guests.',
    });
    assert.equal(msgRes.status, 201);

    // Admin login required
    const unauthInbox = await request(app).get('/api/admin/messages');
    assert.equal(unauthInbox.status, 401);

    const adminAgent = request.agent(app);
    const loginRes = await adminAgent.post('/api/admin/login').send({
      email: TEST_ADMIN_EMAIL,
      password: TEST_ADMIN_PASS,
    });
    assert.equal(loginRes.status, 200);
    assert.match(loginRes.headers['set-cookie']?.join(';') || '', /ruchulu_admin_session=/);

    const sumRes = await adminAgent.get('/api/admin/summary');
    assert.equal(sumRes.status, 200);
    assert.equal(sumRes.body.summary.dishesCount, 42);

    const inboxRes = await adminAgent.get('/api/admin/messages');
    assert.equal(inboxRes.status, 200);
    assert.ok(inboxRes.body.messages.length >= 1);

    const markRead = await adminAgent
      .patch(`/api/admin/messages/${msgRes.body.contact._id}`)
      .send({ status: 'read', adminNotes: 'Replied via phone' });
    assert.equal(markRead.status, 200);
    assert.equal(markRead.body.message.status, 'read');
  });

  it('blocks disallowed cross-site Origin via CSRF middleware', async () => {
    const app = createApp();
    const res = await request(app)
      .post('/api/contact')
      .set('Origin', 'https://evil.example.com')
      .send({
        name: 'Bad Origin',
        email: 'bad@example.com',
        message: 'Should be blocked by CSRF check.',
      });
    assert.equal(res.status, 403);
  });

  it('fails clearly on invalid configured MONGODB_URI instead of falling back to sample mode', async () => {
    const saved = process.env.MONGODB_URI;
    process.env.MONGODB_URI = 'mongodb://127.0.0.1:1/ruchulu';
    resetConfigCache();
    await assert.rejects(() => connectDatabase(), /Refusing to fall back to sample mode/);
    if (saved === undefined) delete process.env.MONGODB_URI;
    else process.env.MONGODB_URI = saved;
    resetConfigCache();
  });

  it('serializes concurrent reservations and prevents race overbooking', async () => {
    const app = createApp();
    const date = '2028-09-20';
    const [r1, r2] = await Promise.all([
      request(app).post('/api/reservations').send({
        guestName: 'Race Guest One',
        email: 'r1@example.com',
        phone: '+91 98480 88881',
        date,
        time: '8:00 PM',
        partySize: 6,
      }),
      request(app).post('/api/reservations').send({
        guestName: 'Race Guest Two',
        email: 'r2@example.com',
        phone: '+91 98480 88882',
        date,
        time: '8:00 PM',
        partySize: 6,
      }),
    ]);
    const statuses = [r1.status, r2.status].sort();
    assert.deepEqual(statuses, [201, 409]);
  });

  it('verifies Razorpay webhook HMAC signature, amount, currency, and idempotency', async () => {
    process.env.RAZORPAY_KEY_ID = 'rzp_test_key';
    process.env.RAZORPAY_KEY_SECRET = 'rzp_test_secret';
    process.env.RAZORPAY_WEBHOOK_SECRET = 'rzp_webhook_secret';
    resetConfigCache();

    const app = createApp();
    const orderRes = await request(app).post('/api/orders').send({
      customerName: 'Webhook Diner',
      phone: '+91 98480 44444',
      orderType: 'pickup',
      paymentMethod: 'razorpay',
      items: [{ dishId: 'sample-1-andhra-meals', slug: 'andhra-meals', name: 'Andhra Meals', quantity: 1 }],
    });
    assert.equal(orderRes.status, 201);
    const created = memoryStore.orders.find((o) => o.orderNumber === orderRes.body.order.orderNumber);
    created.razorpayOrderId = 'order_test_123';

    const payloadObj = {
      event: 'payment.captured',
      payload: {
        payment: {
          entity: {
            id: 'pay_test_999',
            order_id: 'order_test_123',
            amount: Math.round(created.total * 100),
            currency: 'INR',
          },
        },
      },
    };
    const raw = JSON.stringify(payloadObj);
    const validSig = crypto
      .createHmac('sha256', 'rzp_webhook_secret')
      .update(raw)
      .digest('hex');

    // Bad signature rejected
    const badSig = await request(app)
      .post('/api/orders/razorpay/webhook')
      .set('Content-Type', 'application/json')
      .set('x-razorpay-signature', 'invalid')
      .send(raw);
    assert.equal(badSig.status, 400);

    // Valid signature marks paid
    const good = await request(app)
      .post('/api/orders/razorpay/webhook')
      .set('Content-Type', 'application/json')
      .set('x-razorpay-signature', validSig)
      .set('x-razorpay-event-id', 'evt_1')
      .send(raw);
    assert.equal(good.status, 200);
    assert.equal(created.paymentStatus, 'paid');

    // Duplicate event ignored safely
    const dup = await request(app)
      .post('/api/orders/razorpay/webhook')
      .set('Content-Type', 'application/json')
      .set('x-razorpay-signature', validSig)
      .set('x-razorpay-event-id', 'evt_1')
      .send(raw);
    assert.equal(dup.status, 200);
    assert.equal(dup.body.duplicate, true);
  });

  it('invalidates used password reset token after successful reset', async () => {
    const app = createApp();
    await request(app).post('/api/auth/register').send({
      name: 'Reset Once',
      email: 'once@example.com',
      phone: '+91 98480 22222',
      password: 'Password1A',
      confirmPassword: 'Password1A',
      termsAccepted: true,
    });
    const forgot = await request(app).post('/api/auth/forgot-password').send({ email: 'once@example.com' });
    const tok = forgot.body.devResetToken;
    const first = await request(app).post('/api/auth/reset-password').send({
      email: 'once@example.com',
      token: tok,
      newPassword: 'Password2B',
      confirmPassword: 'Password2B',
    });
    assert.equal(first.status, 200);

    const replay = await request(app).post('/api/auth/reset-password').send({
      email: 'once@example.com',
      token: tok,
      newPassword: 'Password3C',
      confirmPassword: 'Password3C',
    });
    assert.equal(replay.status, 400);
  });
});
