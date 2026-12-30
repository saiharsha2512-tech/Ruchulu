import mongoose from 'mongoose';

const statusHistorySchema = new mongoose.Schema(
  {
    status: { type: String, required: true },
    note: { type: String, default: '' },
    at: { type: Date, default: Date.now },
  },
  { _id: false }
);

const reservationSchema = new mongoose.Schema(
  {
    confirmationCode: { type: String, required: true, unique: true },
    customerId: { type: String, default: null, index: true },
    guestName: { type: String, required: true, trim: true, maxlength: 100 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 160 },
    phone: { type: String, required: true, trim: true, maxlength: 24 },
    date: { type: String, required: true },
    time: { type: String, required: true },
    partySize: { type: Number, required: true, min: 1, max: 20 },
    seatingZone: {
      type: String,
      enum: [
        'Main Dining Hall',
        'Banana-Leaf Courtyard',
        'Private Alcove (6–12 guests)',
        'Coastal Chef Counter',
        'Godavari Verandah',
        'Brass Alcove (Private)',
        'Courtyard Terrace',
      ],
      default: 'Main Dining Hall',
    },
    occasion: { type: String, trim: true, default: '', maxlength: 120 },
    specialRequests: { type: String, trim: true, default: '', maxlength: 400 },
    status: {
      type: String,
      enum: ['requested', 'confirmed', 'seated', 'cancelled'],
      default: 'requested',
    },
    statusHistory: { type: [statusHistorySchema], default: [] },
    isTestReservation: { type: Boolean, default: true },
  },
  { timestamps: true }
);

reservationSchema.index({ date: 1, time: 1 });
reservationSchema.index({ createdAt: -1 });

export const Reservation =
  mongoose.models.Reservation ||
  mongoose.model('Reservation', reservationSchema);
