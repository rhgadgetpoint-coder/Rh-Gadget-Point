export type StockStatus = 'in_stock' | 'low_stock' | 'out_of_stock';

export interface Product {
  id: string;
  name: string;
  sku: string;
  categoryId: string;
  price: number;
  oldPrice: number;
  discountPercent: number;
  stockCount: number;
  stockStatus: StockStatus;
  description: string;
  specs: string[];
  imageUrl: string;
  isFeatured: boolean;
  isHotDeal: boolean;
  isLatest: boolean;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  imageUrl: string;
  displayOrder: number;
}

export interface Banner {
  id: string;
  title: string;
  subtitle: string;
  ctaText: string;
  targetCategory: string;
  imageUrl: string;
  isActive: boolean;
  displayOrder: number;
}

export interface StoreSettings {
  storeName: string;
  tagline: string;
  whatsappNumber: string;
  contactPhone: string;
  contactEmail: string;
  storeAddress: string;
  deliveryFeeDhaka: number;
  deliveryFeeOutside: number;
  freeDeliveryThreshold: number;
  serviceHours: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export type OrderStatus = 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';

export interface OrderItem {
  productId: string;
  name: string;
  sku: string;
  price: number;
  quantity: number;
  imageUrl: string;
}

export interface Order {
  id: string;
  orderCode: string;
  userId: string;
  customerName: string;
  mobileNumber: string;
  district: string;
  area: string;
  fullAddress: string;
  customerEmail: string;
  items: OrderItem[];
  totalQuantity: number;
  subtotal: number;
  deliveryCharge: number;
  totalAmount: number;
  status: OrderStatus;
  adminNote: string;
  createdAt: string;
  updatedAt: string;
}

export type AppView = 'storefront' | 'admin-login' | 'admin-dashboard';

export type AdminTab =
  | 'overview'
  | 'orders'
  | 'products'
  | 'categories'
  | 'banners'
  | 'images'
  | 'whatsapp'
  | 'settings'
  | 'firebase-guide';

export interface CheckoutFormData {
  customerName: string;
  mobileNumber: string;
  district: string;
  area: string;
  fullAddress: string;
  email: string;
  quantity: number;
}
