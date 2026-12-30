import mongoose from 'mongoose';

const dishSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    teluguName: { type: String, default: '', trim: true },
    category: {
      type: String,
      required: true,
      enum: [
        'Vegetarian',
        'Non-Vegetarian',
        'Seafood',
        'Breakfast',
        'Snacks',
        'Sweets',
        'Drinks',
      ],
    },
    region: {
      type: String,
      required: true,
      enum: [
        'Coastal Andhra',
        'Godavari',
        'Krishna-Guntur',
        'Rayalaseema',
        'North Andhra',
      ],
    },
    description: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    isSamplePrice: { type: Boolean, default: true },
    isVeg: { type: Boolean, required: true },
    isSeafood: { type: Boolean, default: false },
    spiceLevel: { type: Number, required: true, min: 0, max: 5 },
    image: { type: String, required: true },
    featured: { type: Boolean, default: false },
    available: { type: Boolean, default: true },
    tags: [{ type: String }],
  },
  { timestamps: true }
);

export const Dish = mongoose.models.Dish || mongoose.model('Dish', dishSchema);
