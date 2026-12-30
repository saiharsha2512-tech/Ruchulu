import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema(
  {
    dishId: { type: String, required: true },
    name: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
    isVeg: { type: Boolean, default: true },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, required: true, unique: true },
    customerName: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, trim: true, default: '' },
    orderType: {
      type: String,
      enum: ['delivery', 'pickup'],
      default: 'delivery',
    },
    address: { type: String, trim: true, default: '' },
    notes: { type: String, trim: true, default: '' },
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
    paymentMethod: {
      type: String,
      enum: ['pay_at_restaurant', 'cod', 'razorpay_pending'],
      default: 'pay_at_restaurant',
    },
    paymentStatus: {
      type: String,
      enum: ['unpaid', 'pending_gateway', 'paid'],
      default: 'unpaid',
    },
    razorpayOrderId: { type: String, default: '' },
    isTestOrder: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Order =
  mongoose.models.Order || mongoose.model('Order', orderSchema);
