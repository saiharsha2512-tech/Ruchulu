import mongoose from 'mongoose';

const reservationSchema = new mongoose.Schema(
  {
    confirmationCode: { type: String, required: true, unique: true },
    guestName: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    date: { type: String, required: true },
    time: { type: String, required: true },
    partySize: { type: Number, required: true, min: 1, max: 20 },
    seatingZone: {
      type: String,
      enum: [
        'Godavari Verandah',
        'Main Dining Hall',
        'Brass Alcove (Private)',
        'Courtyard Terrace',
      ],
      default: 'Main Dining Hall',
    },
    occasion: { type: String, trim: true, default: '' },
    specialRequests: { type: String, trim: true, default: '' },
    status: {
      type: String,
      enum: ['requested', 'confirmed', 'cancelled'],
      default: 'requested',
    },
    isTestReservation: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Reservation =
  mongoose.models.Reservation ||
  mongoose.model('Reservation', reservationSchema);
