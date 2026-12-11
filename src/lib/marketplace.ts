import {
  CartItem,
  LicenseRecord,
  LicenseType,
  LogoProduct,
  LogoStyle,
  Order,
  OrderItem,
} from '../types/marketplace';
import { generateLicenseNumber, generateOrderNumber, slugify } from './utils';

export type SortOption = 'featured' | 'newest' | 'popular' | 'price-asc' | 'price-desc';
export type PriceRangeFilter = 'all' | 'under-300' | '300-1000' | '1000-plus';
export type AvailabilityFilter = 'all' | 'exclusive-available' | 'new-arrivals' | 'featured';

export interface ProductFilterCriteria {
  query?: string;
  categorySlug?: string;
  categoryId?: string;
  style?: LogoStyle | 'all';
  priceRange?: PriceRangeFilter;
  availability?: AvailabilityFilter;
  sortBy?: SortOption;
  includeUnpublished?: boolean;
}

export function filterAndSortProducts(
  products: LogoProduct[],
  criteria: ProductFilterCriteria
): LogoProduct[] {
  const {
    query = '',
    categoryId = 'all',
    style = 'all',
    priceRange = 'all',
    availability = 'all',
    sortBy = 'featured',
    includeUnpublished = false,
  } = criteria;

  const normalizedQuery = query.trim().toLowerCase();

  const filtered = products.filter((product) => {
    if (!includeUnpublished && product.status !== 'published' && product.status !== 'sold_exclusive') {
      return false;
    }

    if (categoryId !== 'all' && product.categoryId !== categoryId) {
      return false;
    }

    if (style !== 'all' && product.style !== style) {
      return false;
    }

    if (availability === 'exclusive-available' && (!product.exclusiveAvailable || product.status === 'sold_exclusive')) {
      return false;
    }
    if (availability === 'new-arrivals' && !product.isNewArrival) {
      return false;
    }
    if (availability === 'featured' && !product.featured) {
      return false;
    }

    if (priceRange === 'under-300' && product.nonExclusivePrice >= 300) {
      return false;
    }
    if (
      priceRange === '300-1000' &&
      (product.nonExclusivePrice < 300 || product.nonExclusivePrice > 1000) &&
      (product.exclusivePrice < 300 || product.exclusivePrice > 1000)
    ) {
      return false;
    }
    if (priceRange === '1000-plus' && product.exclusivePrice < 1000) {
      return false;
    }

    if (normalizedQuery) {
      const haystack = [
        product.title,
        product.shortDescription,
        product.categoryName,
        product.style,
        ...product.tags,
      ]
        .join(' ')
        .toLowerCase();

      if (!haystack.includes(normalizedQuery)) {
        return false;
      }
    }

    return true;
  });

  return [...filtered].sort((a, b) => {
    switch (sortBy) {
      case 'newest':
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      case 'popular':
        return b.salesCount - a.salesCount;
      case 'price-asc':
        return a.nonExclusivePrice - b.nonExclusivePrice;
      case 'price-desc':
        return b.exclusivePrice - a.exclusivePrice;
      case 'featured':
      default:
        if (a.featured !== b.featured) {
          return a.featured ? -1 : 1;
        }
        return b.salesCount - a.salesCount;
    }
  });
}

export function paginateItems<T>(
  items: T[],
  page: number,
  pageSize: number
): { items: T[]; totalPages: number; currentPage: number; totalItems: number } {
  const safePageSize = Math.max(1, pageSize);
  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / safePageSize));
  const currentPage = Math.min(Math.max(1, page), totalPages);
  const start = (currentPage - 1) * safePageSize;

  return {
    items: items.slice(start, start + safePageSize),
    totalPages,
    currentPage,
    totalItems,
  };
}

export function getLicensePrice(product: LogoProduct, licenseType: LicenseType): number {
  return licenseType === 'exclusive' ? product.exclusivePrice : product.nonExclusivePrice;
}

export function canPurchaseLicense(product: LogoProduct, licenseType: LicenseType): boolean {
  if (product.status === 'sold_exclusive' || product.status === 'archived' || product.status === 'draft') {
    return false;
  }
  if (licenseType === 'exclusive') {
    return product.exclusiveAvailable;
  }
  return product.nonExclusiveAvailable;
}

export function upsertCartItem(
  cart: CartItem[],
  product: LogoProduct,
  licenseType: LicenseType
): { cart: CartItem[]; error?: string } {
  if (!canPurchaseLicense(product, licenseType)) {
    return {
      cart,
      error:
        product.status === 'sold_exclusive'
          ? `${product.title} has already been acquired under an Exclusive License.`
          : `The ${licenseType} license for ${product.title} is currently unavailable.`,
    };
  }

  const existingIndex = cart.findIndex((item) => item.productId === product.id);
  const nextItem: CartItem = {
    productId: product.id,
    licenseType,
    addedAt: new Date().toISOString(),
  };

  if (existingIndex >= 0) {
    const updated = [...cart];
    updated[existingIndex] = nextItem;
    return { cart: updated };
  }

  return { cart: [...cart, nextItem] };
}

export function calculateCartTotals(
  cart: CartItem[],
  products: LogoProduct[]
): { subtotal: number; processingFee: number; total: number; lineCount: number } {
  let subtotal = 0;
  let lineCount = 0;

  for (const item of cart) {
    const product = products.find((p) => p.id === item.productId);
    if (!product) continue;
    subtotal += getLicensePrice(product, item.licenseType);
    lineCount += 1;
  }

  // Digital license platform fee is $0 (transparent pricing)
  const processingFee = 0;
  return {
    subtotal,
    processingFee,
    total: subtotal + processingFee,
    lineCount,
  };
}

export interface CheckoutSubmissionInput {
  userId: string;
  customerName: string;
  customerEmail: string;
  companyName?: string;
  billingCountry: string;
  cart: CartItem[];
  products: LogoProduct[];
  existingOrdersCount: number;
  existingLicensesCount: number;
  paypalTransactionId: string;
}

export function executeMockCheckout(input: CheckoutSubmissionInput): {
  order: Order;
  newLicenses: LicenseRecord[];
  updatedProducts: LogoProduct[];
} {
  const issuedAt = new Date().toISOString();
  const orderNumber = generateOrderNumber(input.existingOrdersCount + 1);
  const orderId = `ord-${Date.now()}`;

  const orderItems: OrderItem[] = [];
  const newLicenses: LicenseRecord[] = [];
  const exclusiveSoldIds = new Set<string>();

  input.cart.forEach((cartItem, index) => {
    const product = input.products.find((p) => p.id === cartItem.productId);
    if (!product || !canPurchaseLicense(product, cartItem.licenseType)) {
      return;
    }

    const licenseNumber = generateLicenseNumber(input.existingLicensesCount + index + 1);
    const licenseId = `lic-${Date.now()}-${index}`;
    const unitPrice = getLicensePrice(product, cartItem.licenseType);

    orderItems.push({
      productId: product.id,
      productTitle: product.title,
      productSlug: product.slug,
      svgId: product.svgId,
      licenseType: cartItem.licenseType,
      unitPrice,
      licenseId,
    });

    newLicenses.push({
      id: licenseId,
      licenseNumber,
      orderId,
      orderNumber,
      productId: product.id,
      productTitle: product.title,
      productSlug: product.slug,
      svgId: product.svgId,
      userId: input.userId,
      holderName: input.customerName,
      holderEmail: input.customerEmail,
      companyName: input.companyName,
      licenseType: cartItem.licenseType,
      verificationStatus: 'verified',
      issuedAt,
      includedFiles: product.specs.deliverableFormats,
    });

    if (cartItem.licenseType === 'exclusive') {
      exclusiveSoldIds.add(product.id);
    }
  });

  const subtotal = orderItems.reduce((sum, item) => sum + item.unitPrice, 0);

  const order: Order = {
    id: orderId,
    orderNumber,
    userId: input.userId,
    customerName: input.customerName,
    customerEmail: input.customerEmail,
    companyName: input.companyName,
    billingCountry: input.billingCountry,
    items: orderItems,
    subtotal,
    processingFee: 0,
    total: subtotal,
    paymentMethod: 'PayPal',
    paymentStatus: 'paid',
    paypalTransactionId: input.paypalTransactionId,
    createdAt: issuedAt,
  };

  const updatedProducts = input.products.map((product) => {
    const purchasedItem = orderItems.find((item) => item.productId === product.id);
    if (!purchasedItem) return product;

    if (exclusiveSoldIds.has(product.id)) {
      return {
        ...product,
        exclusiveAvailable: false,
        nonExclusiveAvailable: false,
        status: 'sold_exclusive' as const,
        salesCount: product.salesCount + 1,
      };
    }

    return {
      ...product,
      salesCount: product.salesCount + 1,
    };
  });

  return { order, newLicenses, updatedProducts };
}

export function validateProductDraft(draft: {
  title: string;
  slug: string;
  shortDescription: string;
  exclusivePrice: number;
  nonExclusivePrice: number;
}): { valid: boolean; errors: Record<string, string> } {
  const errors: Record<string, string> = {};

  if (!draft.title.trim()) {
    errors.title = 'Logo title is required.';
  }
  const normalizedSlug = slugify(draft.slug || draft.title);
  if (!normalizedSlug) {
    errors.slug = 'A valid URL slug is required.';
  }
  if (!draft.shortDescription.trim()) {
    errors.shortDescription = 'Short description is required.';
  }
  if (Number.isNaN(draft.nonExclusivePrice) || draft.nonExclusivePrice <= 0) {
    errors.nonExclusivePrice = 'Non-exclusive price must be greater than $0.';
  }
  if (Number.isNaN(draft.exclusivePrice) || draft.exclusivePrice <= draft.nonExclusivePrice) {
    errors.exclusivePrice = 'Exclusive price must exceed non-exclusive price.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}
