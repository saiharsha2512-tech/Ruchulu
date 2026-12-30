import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema(
  {
    dishId: { type: String, required: true },
    slug: { type: String, default: '' },
    name: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1, max: 25 },
    isVeg: { type: Boolean, default: true },
  },
  { _id: false }
);

const statusHistorySchema = new mongoose.Schema(
  {
    status: { type: String, required: true },
    note: { type: String, default: '' },
    at: { type: Date, default: Date.now },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, required: true, unique: true },
    trackingTokenHash: { type: String, required: true, select: false },
    customerId: { type: String, default: null, index: true },
    customerName: { type: String, required: true, trim: true, maxlength: 100 },
    phone: { type: String, required: true, trim: true, maxlength: 24 },
    email: { type: String, trim: true, lowercase: true, default: '', maxlength: 160 },
    orderType: {
      type: String,
      enum: ['delivery', 'pickup'],
      default: 'delivery',
    },
    address: { type: String, trim: true, default: '', maxlength: 500 },
    notes: { type: String, trim: true, default: '', maxlength: 400 },
    items: { type: [orderItemSchema], required: true },
    subtotal: { type: Number, required: true, min: 0 },
    tax: { type: Number, required: true, min: 0 },
    deliveryFee: { type: Number, required: true, min: 0 },
    total: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'preparing', 'ready', 'delivered', 'cancelled'],
      default: 'pending',
    },
    statusHistory: { type: [statusHistorySchema], default: [] },
    paymentMethod: {
      type: String,
      enum: ['pay_at_restaurant', 'cod', 'razorpay'],
      default: 'pay_at_restaurant',
    },
    paymentStatus: {
      type: String,
      enum: ['unpaid', 'pending_gateway', 'paid', 'failed', 'unavailable_test_mode'],
      default: 'unpaid',
    },
    razorpayOrderId: { type: String, default: '' },
    razorpayPaymentId: { type: String, default: '' },
    razorpaySignatureVerified: { type: Boolean, default: false },
    processedWebhookEventIds: { type: [String], default: [] },
    cancelledAt: { type: Date, default: null },
    isTestOrder: { type: Boolean, default: true },
  },
  { timestamps: true }
);

orderSchema.index({ createdAt: -1 });
orderSchema.index({ razorpayOrderId: 1 });

export const Order =
  mongoose.models.Order || mongoose.model('Order', orderSchema);
