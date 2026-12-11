import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateCartTotals,
  canPurchaseLicense,
  executeMockCheckout,
  filterAndSortProducts,
  paginateItems,
  upsertCartItem,
  validateProductDraft,
} from './marketplace';
import type { LogoProduct } from '../types/marketplace';

const SAMPLE_PRODUCTS: LogoProduct[] = [
  {
    id: 'p1',
    title: 'Kinetik',
    slug: 'kinetik',
    shortDescription: 'Precision forward lettermark.',
    description: 'Clean lettermark for robotics.',
    categoryId: 'cat-tech',
    categoryName: 'Technology & SaaS',
    style: 'Lettermark',
    tags: ['robotics', 'ai'],
    exclusivePrice: 1600,
    nonExclusivePrice: 240,
    exclusiveAvailable: true,
    nonExclusiveAvailable: true,
    status: 'published',
    featured: true,
    isNewArrival: true,
    salesCount: 18,
    createdAt: '2026-11-20T10:00:00Z',
    svgId: 'kinetik',
    primaryColor: '#171717',
    secondaryColor: '#737373',
    accentColor: '#FA6D45',
    specs: {
      gridRatio: '1:1',
      colorSpace: 'CMYK + RGB',
      minPrintSizeMm: 10,
      typographyPairing: 'Plus Jakarta Sans',
      deliverableFormats: ['AI', 'EPS', 'SVG', 'PDF'],
    },
  },
  {
    id: 'p2',
    title: 'Vespera',
    slug: 'vespera',
    shortDescription: 'Botanical crest emblem.',
    description: 'Editorial emblem for hospitality.',
    categoryId: 'cat-hospitality',
    categoryName: 'Hospitality & Craft',
    style: 'Emblem',
    tags: ['hotel', 'editorial'],
    exclusivePrice: 1200,
    nonExclusivePrice: 190,
    exclusiveAvailable: false,
    nonExclusiveAvailable: false,
    status: 'sold_exclusive',
    featured: false,
    isNewArrival: false,
    salesCount: 4,
    createdAt: '2026-10-01T10:00:00Z',
    svgId: 'vespera',
    primaryColor: '#171717',
    secondaryColor: '#525252',
    accentColor: '#FA6D45',
    specs: {
      gridRatio: '1:1',
      colorSpace: 'CMYK + RGB',
      minPrintSizeMm: 14,
      typographyPairing: 'Playfair Display',
      deliverableFormats: ['AI', 'EPS', 'SVG', 'PDF'],
    },
  },
  {
    id: 'p3',
    title: 'Northline',
    slug: 'northline',
    shortDescription: 'Architectural geometric mark.',
    description: 'Structural mark for studios.',
    categoryId: 'cat-arch',
    categoryName: 'Architecture & Studio',
    style: 'Geometric Mark',
    tags: ['architecture', 'minimal'],
    exclusivePrice: 1400,
    nonExclusivePrice: 220,
    exclusiveAvailable: true,
    nonExclusiveAvailable: true,
    status: 'published',
    featured: false,
    isNewArrival: true,
    salesCount: 25,
    createdAt: '2026-12-01T10:00:00Z',
    svgId: 'northline',
    primaryColor: '#171717',
    secondaryColor: '#525252',
    accentColor: '#FA6D45',
    specs: {
      gridRatio: '1:1',
      colorSpace: 'CMYK + RGB',
      minPrintSizeMm: 12,
      typographyPairing: 'DM Sans',
      deliverableFormats: ['AI', 'EPS', 'SVG', 'PDF'],
    },
  },
];

test('filterAndSortProducts filters by query, availability, and sorts by popular', () => {
  const results = filterAndSortProducts(SAMPLE_PRODUCTS, {
    query: 'mark',
    availability: 'exclusive-available',
    sortBy: 'popular',
  });
  assert.equal(results.length, 2);
  assert.equal(results[0].id, 'p3');
  assert.equal(results[1].id, 'p1');
});

test('paginateItems clamps out-of-bounds pages and slices cleanly', () => {
  const page = paginateItems(SAMPLE_PRODUCTS, 5, 2);
  assert.equal(page.totalPages, 2);
  assert.equal(page.currentPage, 2);
  assert.equal(page.items.length, 1);
  assert.equal(page.items[0].id, 'p3');
});

test('upsertCartItem blocks sold exclusive logos and switches license tiers cleanly', () => {
  const blocked = upsertCartItem([], SAMPLE_PRODUCTS[1], 'exclusive');
  assert.equal(blocked.cart.length, 0);
  assert.ok(blocked.error);

  const first = upsertCartItem([], SAMPLE_PRODUCTS[0], 'non-exclusive');
  assert.equal(first.cart.length, 1);
  assert.equal(calculateCartTotals(first.cart, SAMPLE_PRODUCTS).total, 240);

  const upgraded = upsertCartItem(first.cart, SAMPLE_PRODUCTS[0], 'exclusive');
  assert.equal(upgraded.cart.length, 1);
  assert.equal(calculateCartTotals(upgraded.cart, SAMPLE_PRODUCTS).total, 1600);
});

test('executeMockCheckout marks exclusive product sold_exclusive and issues license records', () => {
  const result = executeMockCheckout({
    userId: 'user-buyer-1',
    customerName: 'Elena Vance',
    customerEmail: 'elena@studio.com',
    billingCountry: 'United States',
    cart: [
      { productId: 'p1', licenseType: 'exclusive', addedAt: '2026-12-10T00:00:00Z' },
      { productId: 'p3', licenseType: 'non-exclusive', addedAt: '2026-12-10T00:00:00Z' },
    ],
    products: SAMPLE_PRODUCTS,
    existingOrdersCount: 10,
    existingLicensesCount: 20,
    paypalTransactionId: 'TXN-998811',
  });

  assert.equal(result.order.total, 1820);
  assert.equal(result.newLicenses.length, 2);

  const updatedP1 = result.updatedProducts.find((p) => p.id === 'p1')!;
  const updatedP3 = result.updatedProducts.find((p) => p.id === 'p3')!;

  assert.equal(updatedP1.status, 'sold_exclusive');
  assert.equal(canPurchaseLicense(updatedP1, 'exclusive'), false);
  assert.equal(canPurchaseLicense(updatedP1, 'non-exclusive'), false);

  assert.equal(updatedP3.status, 'published');
  assert.equal(canPurchaseLicense(updatedP3, 'non-exclusive'), true);
});

test('validateProductDraft enforces pricing and required fields', () => {
  const invalid = validateProductDraft({
    title: '',
    slug: '',
    shortDescription: '',
    nonExclusivePrice: 200,
    exclusivePrice: 150,
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.title);
  assert.ok(invalid.errors.exclusivePrice);
});
