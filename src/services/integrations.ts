import type { LicenseType, LogoProduct, Order } from '../types/marketplace';

/**
 * Integration boundaries for future full-stack implementation.
 * These interfaces mirror the planned Convex schema, PayPal Checkout API,
 * Cloudflare R2 asset storage, and Resend transactional email workflows.
 */

export const CONVEX_SCHEMA_TABLES = [
  'users',
  'products',
  'categories',
  'collections',
  'orders',
  'payments',
  'licenses',
  'favorites',
  'conversations',
  'messages',
  'notifications',
] as const;

export type ConvexTableName = (typeof CONVEX_SCHEMA_TABLES)[number];

export interface PayPalCreateOrderRequest {
  items: Array<{ productId: string; licenseType: LicenseType; unitPrice: number }>;
  customerEmail: string;
  totalUsd: number;
}

export interface PayPalCreateOrderResponse {
  paypalOrderId: string;
  approvalStatus: 'CREATED' | 'APPROVED' | 'CAPTURED' | 'FAILED';
  mode: 'mock-prototype';
}

export interface R2SignedDownloadResult {
  fileName: string;
  format: 'AI' | 'EPS' | 'SVG' | 'PDF';
  signedUrl: string;
  expiresInSeconds: number;
}

export interface ResendEmailDispatch {
  template:
    | 'account-welcome'
    | 'password-reset'
    | 'order-confirmation'
    | 'payment-receipt'
    | 'license-delivery'
    | 'support-reply';
  recipientEmail: string;
  subject: string;
  queuedAt: string;
}

export const PayPalCheckoutAdapter = {
  async createOrder(payload: PayPalCreateOrderRequest): Promise<PayPalCreateOrderResponse> {
    // Future integration: POST /api/paypal/create-order -> PayPal Orders v2 API
    return {
      paypalOrderId: `PP-${Date.now().toString().slice(-8)}`,
      approvalStatus: 'CREATED',
      mode: 'mock-prototype',
    };
  },

  async capturePayment(paypalOrderId: string): Promise<{
    captured: boolean;
    transactionId: string;
    capturedAt: string;
  }> {
    // Future integration: POST /api/paypal/capture-order -> webhook verification in Convex
    return {
      captured: true,
      transactionId: `TXN-${paypalOrderId.replace('PP-', '')}`,
      capturedAt: new Date().toISOString(),
    };
  },

  async refundOrder(order: Order): Promise<{ refunded: boolean; refundReference: string }> {
    // Future integration: PayPal Payments v2 Capture Refund
    return {
      refunded: true,
      refundReference: `REF-${order.orderNumber}`,
    };
  },
};

export const R2StorageAdapter = {
  getPreviewAssetKey(product: LogoProduct): string {
    return `previews/${product.slug}/preview.svg`;
  },

  requestSignedDownload(
    productSlug: string,
    format: 'AI' | 'EPS' | 'SVG' | 'PDF',
    licenseNumber: string
  ): R2SignedDownloadResult {
    // Future integration: Convex action calling Cloudflare R2 Presigned URL
    return {
      fileName: `${productSlug}-${licenseNumber.toLowerCase()}.${format.toLowerCase()}`,
      format,
      signedUrl: `#r2-presigned-${productSlug}-${format.toLowerCase()}`,
      expiresInSeconds: 900,
    };
  },
};

export const ResendEmailAdapter = {
  buildReceiptNotification(
    recipientEmail: string,
    orderNumber: string
  ): ResendEmailDispatch {
    // Future integration: Resend SDK transactional dispatch
    return {
      template: 'order-confirmation',
      recipientEmail,
      subject: `LogoStore Receipt & License Delivery — ${orderNumber}`,
      queuedAt: new Date().toISOString(),
    };
  },
};
