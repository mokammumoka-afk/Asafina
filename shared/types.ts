export type UserRole = 'super_admin' | 'admin' | 'staff' | 'customer';

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'preparing'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled';

export type OrderType = 'delivery' | 'dine_in' | 'pickup';

export type ItemSize = 'small' | 'medium' | 'large';

export interface User {
  id: string;
  name: string;
  email: string;
  photoURL?: string;
  role: UserRole;
  points: number;
  createdAt: string;
}

export interface MenuCategory {
  id: string;
  name: string;
  nameAr: string;
  icon: string;
  order: number;
}

export interface SizePrice {
  size: ItemSize;
  price: number;
}

export interface MenuItem {
  id: string;
  name: string;
  nameAr: string;
  description: string;
  descriptionAr: string;
  categoryId: string;
  image: string;
  basePrice: number;
  sizes: SizePrice[];
  rating: number;
  reviewCount: number;
  deliveryTime: number; // minutes
  available: boolean;
  featured: boolean;
}

export interface CartItem {
  menuItemId: string;
  menuItem: MenuItem;
  quantity: number;
  size: ItemSize;
  price: number;
}

export interface OrderItem {
  menuItemId: string;
  name: string;
  nameAr: string;
  quantity: number;
  size: ItemSize;
  unitPrice: number;
  totalPrice: number;
}

export interface Order {
  id: string;
  userId: string;
  user?: User;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  total: number;
  pointsUsed: number;
  pointsEarned: number;
  type: OrderType;
  status: OrderStatus;
  deliveryAddress?: string;
  dineInGuests?: number;
  riderId?: string;
  rider?: User;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface LoyaltySettings {
  pointsPerDollar: number;      // e.g. 10 points per $1
  pointsRedeemValue: number;    // e.g. 100 points = $5
  minPointsToRedeem: number;
}

export interface DashboardStats {
  totalOrders: number;
  todayOrders: number;
  totalRevenue: number;
  todayRevenue: number;
  topItems: { item: MenuItem; count: number }[];
  ordersByStatus: Record<OrderStatus, number>;
}
