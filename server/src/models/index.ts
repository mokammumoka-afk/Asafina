import mongoose, { Schema, Document } from 'mongoose';

// ─── User ────────────────────────────────────────────────────────────────────
export interface IUser extends Document {
  supabaseUid: string;
  name: string;
  email: string;
  photoURL: string;
  role: 'super_admin' | 'admin' | 'staff' | 'customer';
  points: number;
  createdAt: Date;
}

const UserSchema = new Schema<IUser>({
  supabaseUid: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  photoURL: { type: String, default: '' },
  role: { type: String, enum: ['super_admin', 'admin', 'staff', 'customer'], default: 'customer' },
  points: { type: Number, default: 0 },
}, { timestamps: true });

export const User = mongoose.model<IUser>('User', UserSchema);

// ─── Menu Category ────────────────────────────────────────────────────────────
export interface IMenuCategory extends Document {
  name: string;
  nameAr: string;
  icon: string;
  order: number;
}

const MenuCategorySchema = new Schema<IMenuCategory>({
  name: { type: String, required: true },
  nameAr: { type: String, required: true },
  icon: { type: String, required: true },
  order: { type: Number, default: 0 },
});

export const MenuCategory = mongoose.model<IMenuCategory>('MenuCategory', MenuCategorySchema);

// ─── Menu Item ────────────────────────────────────────────────────────────────
export interface IMenuItem extends Document {
  name: string;
  nameAr: string;
  description: string;
  descriptionAr: string;
  categoryId: mongoose.Types.ObjectId;
  image: string;
  basePrice: number;
  sizes: { size: string; price: number }[];
  rating: number;
  reviewCount: number;
  deliveryTime: number;
  available: boolean;
  featured: boolean;
}

const MenuItemSchema = new Schema<IMenuItem>({
  name: { type: String, required: true },
  nameAr: { type: String, required: true },
  description: { type: String, default: '' },
  descriptionAr: { type: String, default: '' },
  categoryId: { type: Schema.Types.ObjectId, ref: 'MenuCategory', required: true },
  image: { type: String, required: true },
  basePrice: { type: Number, required: true },
  sizes: [{ size: String, price: Number }],
  rating: { type: Number, default: 0 },
  reviewCount: { type: Number, default: 0 },
  deliveryTime: { type: Number, default: 30 },
  available: { type: Boolean, default: true },
  featured: { type: Boolean, default: false },
}, { timestamps: true });

export const MenuItem = mongoose.model<IMenuItem>('MenuItem', MenuItemSchema);

// ─── Order ────────────────────────────────────────────────────────────────────
export interface IOrder extends Document {
  userId: mongoose.Types.ObjectId;
  items: {
    menuItemId: mongoose.Types.ObjectId;
    name: string;
    nameAr: string;
    quantity: number;
    size: string;
    unitPrice: number;
    totalPrice: number;
  }[];
  subtotal: number;
  discount: number;
  total: number;
  pointsUsed: number;
  pointsEarned: number;
  type: 'delivery' | 'dine_in' | 'pickup';
  status: 'pending_payment' | 'pending' | 'confirmed' | 'preparing' | 'out_for_delivery' | 'delivered' | 'cancelled';
  paymentStatus: 'unpaid' | 'paid' | 'failed' | 'refunded';
  paymentMethod?: string;
  dpaySessionId?: number;
  dpayTxId?: string;
  deliveryAddress?: string;
  dineInGuests?: number;
  riderId?: mongoose.Types.ObjectId;
  notes?: string;
}

const OrderSchema = new Schema<IOrder>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  items: [{
    menuItemId: { type: Schema.Types.ObjectId, ref: 'MenuItem' },
    name: String,
    nameAr: String,
    quantity: Number,
    size: String,
    unitPrice: Number,
    totalPrice: Number,
  }],
  subtotal: { type: Number, required: true },
  discount: { type: Number, default: 0 },
  total: { type: Number, required: true },
  pointsUsed: { type: Number, default: 0 },
  pointsEarned: { type: Number, default: 0 },
  type: { type: String, enum: ['delivery', 'dine_in', 'pickup'], required: true },
  status: {
    type: String,
    enum: ['pending_payment', 'pending', 'confirmed', 'preparing', 'out_for_delivery', 'delivered', 'cancelled'],
    default: 'pending_payment',
  },
  paymentStatus: {
    type: String,
    enum: ['unpaid', 'paid', 'failed', 'refunded'],
    default: 'unpaid',
  },
  paymentMethod: String,
  dpaySessionId: Number,
  dpayTxId: String,
  deliveryAddress: String,
  dineInGuests: Number,
  riderId: { type: Schema.Types.ObjectId, ref: 'User' },
  notes: String,
}, { timestamps: true });

export const Order = mongoose.model<IOrder>('Order', OrderSchema);

// ─── Loyalty Settings ─────────────────────────────────────────────────────────
export interface ILoyaltySettings extends Document {
  pointsPerDollar: number;
  pointsRedeemValue: number;
  minPointsToRedeem: number;
}

const LoyaltySettingsSchema = new Schema<ILoyaltySettings>({
  pointsPerDollar: { type: Number, default: 10 },
  pointsRedeemValue: { type: Number, default: 100 },
  minPointsToRedeem: { type: Number, default: 100 },
});

export const LoyaltySettings = mongoose.model<ILoyaltySettings>('LoyaltySettings', LoyaltySettingsSchema);
