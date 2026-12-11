export type UserRole = 'buyer' | 'admin';

export type LicenseType = 'exclusive' | 'non-exclusive';

export type LogoStyle =
  | 'Lettermark'
  | 'Wordmark'
  | 'Abstract Symbol'
  | 'Geometric Mark'
  | 'Emblem'
  | 'Monogram';

export type PublicationStatus = 'published' | 'draft' | 'archived' | 'sold_exclusive';

export type OrderPaymentStatus = 'paid' | 'pending' | 'failed' | 'refunded';

export type LicenseVerificationStatus = 'active' | 'verified' | 'revoked';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  company?: string;
  location?: string;
  avatarInitials: string;
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  featuredOrder: number;
}

export interface Collection {
  id: string;
  title: string;
  slug: string;
  description: string;
  coverImage?: string;
  productIds: string[];
  curatedBy: string;
}

export interface LogoSpecification {
  gridRatio: string;
  colorSpace: string;
  minPrintSizeMm: number;
  typographyPairing: string;
  deliverableFormats: Array<'AI' | 'EPS' | 'SVG' | 'PDF'>;
}

export interface LogoProduct {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  description: string;
  categoryId: string;
  categoryName: string;
  style: LogoStyle;
  tags: string[];
  exclusivePrice: number;
  nonExclusivePrice: number;
  exclusiveAvailable: boolean;
  nonExclusiveAvailable: boolean;
  status: PublicationStatus;
  featured: boolean;
  isNewArrival: boolean;
  salesCount: number;
  createdAt: string;
  svgId: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  specs: LogoSpecification;
}

export interface CartItem {
  productId: string;
  licenseType: LicenseType;
  addedAt: string;
}

export interface OrderItem {
  productId: string;
  productTitle: string;
  productSlug: string;
  svgId: string;
  licenseType: LicenseType;
  unitPrice: number;
  licenseId: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  companyName?: string;
  billingCountry: string;
  items: OrderItem[];
  subtotal: number;
  processingFee: number;
  total: number;
  paymentMethod: 'PayPal';
  paymentStatus: OrderPaymentStatus;
  paypalTransactionId: string;
  createdAt: string;
}

export interface LicenseRecord {
  id: string;
  licenseNumber: string;
  orderId: string;
  orderNumber: string;
  productId: string;
  productTitle: string;
  productSlug: string;
  svgId: string;
  userId: string;
  holderName: string;
  holderEmail: string;
  companyName?: string;
  licenseType: LicenseType;
  verificationStatus: LicenseVerificationStatus;
  issuedAt: string;
  includedFiles: Array<'AI' | 'EPS' | 'SVG' | 'PDF'>;
}

export interface Message {
  id: string;
  conversationId: string;
  senderRole: UserRole;
  senderName: string;
  body: string;
  sentAt: string;
  read: boolean;
}

export interface Conversation {
  id: string;
  buyerId: string;
  buyerName: string;
  buyerEmail: string;
  subject: string;
  productId?: string;
  productTitle?: string;
  unreadForBuyer: number;
  unreadForAdmin: number;
  updatedAt: string;
  messages: Message[];
}

export interface StoreSettings {
  storeName: string;
  ownerName: string;
  supportEmail: string;
  studioLocation: string;
  currency: 'USD';
  paypalClientConfigured: boolean;
  paypalMode: 'Sandbox' | 'Live';
  r2BucketName: string;
  resendSenderDomain: string;
  legalEntityName: string;
  exclusiveTransferNotice: string;
}

export interface ToastNotification {
  id: string;
  title: string;
  description?: string;
  variant: 'default' | 'success' | 'error';
}

export interface Testimonial {
  id: string;
  quote: string;
  author: string;
  role: string;
  company: string;
  outcome: string;
}

export interface FaqEntry {
  id: string;
  topic: 'Purchasing' | 'Payment' | 'Licensing' | 'Downloads' | 'Refunds';
  question: string;
  answer: string;
}
