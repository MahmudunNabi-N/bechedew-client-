export type Role = "admin" | "user" | "seller";

export interface Category {
  _id: string;
  name: string;
  description?: string;
  image?: string;
  isActive?: boolean;
  listingCount?: number;
  createdAt?: string;
}

export interface AppUser {
  _id: string;
  name: string;
  email: string;
  profileImage?: string;
  image?: string;
  phone?: string;
  address?: string;
  role: Role;
  sellerStatus: "none" | "pending" | "approved" | "rejected";
  businessName?: string;
  businessDescription?: string;
  isBanned?: boolean;
  wishlist?: string[] | Listing[];
  createdAt?: string;
  stats?: { totalOrders: number; totalSpent: number; wishlistCount: number; reviewCount: number };
}

export interface Listing {
  _id: string;
  title: string;
  description: string;
  images: string[];
  price: number;
  categoryId: Category | string;
  condition: "new" | "like-new" | "used" | "refurbished";
  location: string;
  sellerId: AppUser | string;
  status: "pending" | "approved" | "rejected" | "sold" | "active";
  isFeatured?: boolean;
  views?: number;
  rejectionReason?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Order {
  _id: string;
  buyerId: AppUser | string;
  sellerId: AppUser | string;
  listingId: Listing | string;
  amount: number;
  status: "pending" | "confirmed" | "shipped" | "delivered" | "cancelled" | "refunded";
  paymentStatus: "unpaid" | "paid" | "failed" | "refunded";
  shippingAddress?: { fullName?: string; phone?: string; address?: string; city?: string; notes?: string };
  refundRequested?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface Payment {
  _id: string;
  orderId: string | Order;
  transactionId: string;
  amount: number;
  method?: string;
  status: "pending" | "paid" | "failed" | "refunded";
  gatewayResponse?: unknown;
  createdAt?: string;
}

export interface Review {
  _id: string;
  orderId: string;
  reviewerId: AppUser | string;
  sellerId: AppUser | string;
  listingId: Listing | string;
  rating: number;
  comment?: string;
  createdAt?: string;
}

export interface NotificationItem {
  _id: string;
  userId: string;
  type: string;
  title: string;
  message: string;
  read: boolean;
  metadata?: Record<string, unknown>;
  createdAt?: string;
}

export interface Paginated<T> {
  results: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface SellerApplication {
  _id: string;
  userId: AppUser | string;
  businessName: string;
  businessDescription?: string;
  nidOrDocument?: string;
  phone?: string;
  status: "pending" | "approved" | "rejected";
  reviewedBy?: string;
  reviewedAt?: string;
  rejectionReason?: string;
  createdAt?: string;
}
