import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  INITIAL_CATEGORIES,
  INITIAL_COLLECTIONS,
  INITIAL_CONVERSATIONS,
  INITIAL_LICENSES,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  INITIAL_STORE_SETTINGS,
  INITIAL_USERS,
} from '../data/mockData';
import {
  calculateCartTotals,
  executeMockCheckout,
  upsertCartItem,
} from '../lib/marketplace';
import { getLogoSvgMarkup } from '../components/LogoArtwork';
import { PayPalCheckoutAdapter, ResendEmailAdapter } from '../services/integrations';
import type {
  CartItem,
  Category,
  Collection,
  Conversation,
  LicenseRecord,
  LicenseType,
  LicenseVerificationStatus,
  LogoProduct,
  Order,
  StoreSettings,
  ToastNotification,
  User,
} from '../types/marketplace';

interface PersistedState {
  users: User[];
  currentUserId: string | null;
  products: LogoProduct[];
  categories: Category[];
  collections: Collection[];
  orders: Order[];
  licenses: LicenseRecord[];
  favorites: string[];
  cart: CartItem[];
  conversations: Conversation[];
  storeSettings: StoreSettings;
  lastOrderId: string | null;
  theme: 'light' | 'dark';
}

const STORAGE_KEY = 'logostore_prototype_state_v1';

function loadInitialState(): PersistedState {
  const defaults: PersistedState = {
    users: INITIAL_USERS,
    currentUserId: 'user-buyer-1',
    products: INITIAL_PRODUCTS,
    categories: INITIAL_CATEGORIES,
    collections: INITIAL_COLLECTIONS,
    orders: INITIAL_ORDERS,
    licenses: INITIAL_LICENSES,
    favorites: ['logo-1', 'logo-4'],
    cart: [],
    conversations: INITIAL_CONVERSATIONS,
    storeSettings: INITIAL_STORE_SETTINGS,
    lastOrderId: null,
    theme: 'light',
  };

  if (typeof window === 'undefined') return defaults;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      ...defaults,
      ...parsed,
    };
  } catch {
    return defaults;
  }
}

interface StoreContextValue {
  route: string;
  navigate: (path: string) => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  users: User[];
  currentUser: User | null;
  products: LogoProduct[];
  categories: Category[];
  collections: Collection[];
  orders: Order[];
  licenses: LicenseRecord[];
  favorites: string[];
  cart: CartItem[];
  cartTotals: { subtotal: number; processingFee: number; total: number; lineCount: number };
  conversations: Conversation[];
  storeSettings: StoreSettings;
  lastOrder: Order | null;
  toasts: ToastNotification[];
  notify: (title: string, description?: string, variant?: ToastNotification['variant']) => void;
  dismissToast: (id: string) => void;
  // Auth
  loginWithEmail: (email: string, password: string) => { ok: boolean; error?: string };
  switchDemoRole: (role: 'buyer' | 'admin') => void;
  registerAccount: (input: { name: string; email: string; company?: string; password: string }) => {
    ok: boolean;
    error?: string;
  };
  logout: () => void;
  updateProfile: (updates: Partial<Pick<User, 'name' | 'email' | 'company' | 'location'>>) => void;
  // Storefront & Cart
  toggleFavorite: (productId: string) => void;
  addToCart: (productId: string, licenseType: LicenseType) => boolean;
  updateCartLicense: (productId: string, licenseType: LicenseType) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  completeCheckout: (billing: {
    customerName: string;
    customerEmail: string;
    companyName?: string;
    billingCountry: string;
    simulateFailure?: boolean;
  }) => Promise<{ ok: boolean; orderId?: string }>;
  downloadLogoAsset: (svgId: string, slug: string, format: 'AI' | 'EPS' | 'SVG' | 'PDF', licenseNumber?: string) => void;
  downloadLicenseCertificate: (license: LicenseRecord) => void;
  // Messaging
  sendMessage: (conversationId: string, body: string, senderRole: 'buyer' | 'admin') => void;
  startConversation: (subject: string, body: string, product?: LogoProduct) => string;
  markConversationRead: (conversationId: string, role: 'buyer' | 'admin') => void;
  // Admin CRUD
  saveProduct: (product: LogoProduct) => void;
  deleteProduct: (productId: string) => void;
  saveCategory: (category: Category) => void;
  deleteCategory: (categoryId: string) => void;
  saveCollection: (collection: Collection) => void;
  refundOrder: (orderId: string) => void;
  updateLicenseStatus: (licenseId: string, status: LicenseVerificationStatus) => void;
  updateStoreSettings: (settings: StoreSettings) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [route, setRoute] = useState<string>(() => {
    if (typeof window === 'undefined') return '/';
    return window.location.pathname + window.location.search;
  });
  const [toasts, setToasts] = useState<ToastNotification[]>([]);

  useEffect(() => {
    const onPopState = () => {
      setRoute(window.location.pathname + window.location.search);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota issues in private browsing
    }
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    if (state.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.theme]);

  const navigate = useCallback((path: string) => {
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', path);
      setRoute(path);
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback(
    (title: string, description?: string, variant: ToastNotification['variant'] = 'default') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { id, title, description, variant }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    []
  );

  const toggleTheme = useCallback(() => {
    setState((prev) => ({
      ...prev,
      theme: prev.theme === 'light' ? 'dark' : 'light',
    }));
  }, []);

  const currentUser = useMemo(
    () => state.users.find((u) => u.id === state.currentUserId) || null,
    [state.users, state.currentUserId]
  );

  const cartTotals = useMemo(
    () => calculateCartTotals(state.cart, state.products),
    [state.cart, state.products]
  );

  const lastOrder = useMemo(
    () => state.orders.find((o) => o.id === state.lastOrderId) || null,
    [state.orders, state.lastOrderId]
  );

  const loginWithEmail = useCallback(
    (email: string, password: string) => {
      if (!email.trim() || !password.trim()) {
        return { ok: false, error: 'Please enter both email and password.' };
      }
      const normalized = email.trim().toLowerCase();
      const matched = state.users.find((u) => u.email.toLowerCase() === normalized);
      if (matched) {
        setState((prev) => ({ ...prev, currentUserId: matched.id }));
        notify('Signed in', `Welcome back, ${matched.name}.`, 'success');
        return { ok: true };
      }
      // Allow signing in as a buyer demo session for any valid email
      const initials = normalized.slice(0, 2).toUpperCase();
      const newBuyer: User = {
        id: `user-${Date.now()}`,
        name: email.split('@')[0].replace(/[._-]/g, ' '),
        email: normalized,
        role: 'buyer',
        avatarInitials: initials,
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        users: [...prev.users, newBuyer],
        currentUserId: newBuyer.id,
      }));
      notify('Signed in', `Signed in as ${newBuyer.email}.`, 'success');
      return { ok: true };
    },
    [state.users, notify]
  );

  const switchDemoRole = useCallback(
    (role: 'buyer' | 'admin') => {
      const target = state.users.find((u) => u.role === role);
      if (!target) return;
      setState((prev) => ({ ...prev, currentUserId: target.id }));
      notify(
        role === 'admin' ? 'Switched to Store Owner' : 'Switched to Buyer Account',
        `${target.name} (${target.email})`,
        'default'
      );
    },
    [state.users, notify]
  );

  const registerAccount = useCallback(
    (input: { name: string; email: string; company?: string; password: string }) => {
      if (!input.name.trim() || !input.email.trim() || input.password.length < 6) {
        return {
          ok: false,
          error: 'Name, valid email, and a password of at least 6 characters are required.',
        };
      }
      const existing = state.users.some(
        (u) => u.email.toLowerCase() === input.email.trim().toLowerCase()
      );
      if (existing) {
        return { ok: false, error: 'An account with this email already exists.' };
      }
      const parts = input.name.trim().split(/\s+/);
      const avatarInitials = (
        (parts[0]?.[0] || '') + (parts[1]?.[0] || parts[0]?.[1] || '')
      ).toUpperCase();
      const newUser: User = {
        id: `user-${Date.now()}`,
        name: input.name.trim(),
        email: input.email.trim().toLowerCase(),
        role: 'buyer',
        company: input.company?.trim() || undefined,
        avatarInitials,
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        users: [...prev.users, newUser],
        currentUserId: newUser.id,
      }));
      notify('Account created', `Welcome to LogoStore, ${newUser.name}.`, 'success');
      return { ok: true };
    },
    [state.users, notify]
  );

  const logout = useCallback(() => {
    setState((prev) => ({ ...prev, currentUserId: null }));
    notify('Signed out', 'You have been signed out of your session.');
  }, [notify]);

  const updateProfile = useCallback(
    (updates: Partial<Pick<User, 'name' | 'email' | 'company' | 'location'>>) => {
      if (!state.currentUserId) return;
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) => (u.id === prev.currentUserId ? { ...u, ...updates } : u)),
      }));
      notify('Account updated', 'Your profile preferences have been saved.', 'success');
    },
    [state.currentUserId, notify]
  );

  const toggleFavorite = useCallback(
    (productId: string) => {
      setState((prev) => {
        const exists = prev.favorites.includes(productId);
        const next = exists
          ? prev.favorites.filter((id) => id !== productId)
          : [...prev.favorites, productId];
        return { ...prev, favorites: next };
      });
      const wasFav = state.favorites.includes(productId);
      notify(wasFav ? 'Removed from favorites' : 'Saved to favorites');
    },
    [state.favorites, notify]
  );

  const addToCart = useCallback(
    (productId: string, licenseType: LicenseType): boolean => {
      const product = state.products.find((p) => p.id === productId);
      if (!product) return false;
      const result = upsertCartItem(state.cart, product, licenseType);
      if (result.error) {
        notify('License unavailable', result.error, 'error');
        return false;
      }
      setState((prev) => ({ ...prev, cart: result.cart }));
      notify(
        'Added to cart',
        `${product.title} (${licenseType === 'exclusive' ? 'Exclusive' : 'Non-Exclusive'} License)`,
        'success'
      );
      return true;
    },
    [state.products, state.cart, notify]
  );

  const updateCartLicense = useCallback(
    (productId: string, licenseType: LicenseType) => {
      const product = state.products.find((p) => p.id === productId);
      if (!product) return;
      const result = upsertCartItem(state.cart, product, licenseType);
      if (result.error) {
        notify('License unavailable', result.error, 'error');
        return;
      }
      setState((prev) => ({ ...prev, cart: result.cart }));
    },
    [state.products, state.cart, notify]
  );

  const removeFromCart = useCallback(
    (productId: string) => {
      setState((prev) => ({
        ...prev,
        cart: prev.cart.filter((item) => item.productId !== productId),
      }));
      notify('Removed from cart');
    },
    [notify]
  );

  const clearCart = useCallback(() => {
    setState((prev) => ({ ...prev, cart: [] }));
  }, []);

  const completeCheckout = useCallback(
    async (billing: {
      customerName: string;
      customerEmail: string;
      companyName?: string;
      billingCountry: string;
      simulateFailure?: boolean;
    }): Promise<{ ok: boolean; orderId?: string }> => {
      if (state.cart.length === 0) {
        return { ok: false };
      }

      if (billing.simulateFailure) {
        notify('Payment declined', 'PayPal authorization could not be captured.', 'error');
        return { ok: false };
      }

      const totals = calculateCartTotals(state.cart, state.products);
      const created = await PayPalCheckoutAdapter.createOrder({
        items: state.cart.map((item) => {
          const p = state.products.find((prod) => prod.id === item.productId)!;
          return {
            productId: item.productId,
            licenseType: item.licenseType,
            unitPrice: item.licenseType === 'exclusive' ? p.exclusivePrice : p.nonExclusivePrice,
          };
        }),
        customerEmail: billing.customerEmail,
        totalUsd: totals.total,
      });

      const capture = await PayPalCheckoutAdapter.capturePayment(created.paypalOrderId);
      if (!capture.captured) {
        return { ok: false };
      }

      const result = executeMockCheckout({
        userId: currentUser?.id || 'user-guest',
        customerName: billing.customerName,
        customerEmail: billing.customerEmail,
        companyName: billing.companyName,
        billingCountry: billing.billingCountry,
        cart: state.cart,
        products: state.products,
        existingOrdersCount: state.orders.length,
        existingLicensesCount: state.licenses.length,
        paypalTransactionId: capture.transactionId,
      });

      ResendEmailAdapter.buildReceiptNotification(billing.customerEmail, result.order.orderNumber);

      setState((prev) => ({
        ...prev,
        orders: [result.order, ...prev.orders],
        licenses: [...result.newLicenses, ...prev.licenses],
        products: result.updatedProducts,
        cart: [],
        lastOrderId: result.order.id,
      }));

      notify(
        'Order confirmed',
        `Order ${result.order.orderNumber} and license certificates issued.`,
        'success'
      );

      return { ok: true, orderId: result.order.id };
    },
    [state.cart, state.products, state.orders.length, state.licenses.length, currentUser, notify]
  );

  const downloadLogoAsset = useCallback(
    (svgId: string, slug: string, format: 'AI' | 'EPS' | 'SVG' | 'PDF', licenseNumber?: string) => {
      const svgMarkup = getLogoSvgMarkup(svgId);
      const blobContent =
        format === 'SVG'
          ? svgMarkup
          : `% LogoStore ${format} Vector Master Export\n% Slug: ${slug}\n% License: ${licenseNumber || 'Licensed'}\n\n${svgMarkup}`;
      const blob = new Blob([blobContent], {
        type: format === 'SVG' ? 'image/svg+xml' : 'text/plain;charset=utf-8',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${slug}-master.${format.toLowerCase()}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      notify(`Downloading ${format} package`, `${slug}-master.${format.toLowerCase()}`, 'success');
    },
    [notify]
  );

  const downloadLicenseCertificate = useCallback(
    (license: LicenseRecord) => {
      const content = [
        'LOGOSTORE COMMERCIAL LICENSE CERTIFICATE',
        '=======================================',
        `License ID: ${license.licenseNumber}`,
        `Order Reference: ${license.orderNumber}`,
        `Logo Design: ${license.productTitle}`,
        `License Type: ${license.licenseType === 'exclusive' ? 'Exclusive Commercial License' : 'Non-Exclusive Commercial License'}`,
        `Verification Status: ${license.verificationStatus.toUpperCase()}`,
        `Issued Date: ${license.issuedAt}`,
        `Licensee: ${license.holderName} (${license.holderEmail})`,
        license.companyName ? `Company / Entity: ${license.companyName}` : '',
        '',
        'Terms Summary:',
        license.licenseType === 'exclusive'
          ? 'Grants sole worldwide commercial usage rights and immediately removes the mark from future sale on LogoStore. Trademark registration remains a separate regional legal filing.'
          : 'Grants non-exclusive commercial usage rights for digital, print, and brand applications. Additional buyers may license this design independently.',
      ]
        .filter(Boolean)
        .join('\n');

      const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${license.licenseNumber}-${license.productSlug}.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      notify('Certificate downloaded', `${license.licenseNumber}.txt`, 'success');
    },
    [notify]
  );

  const sendMessage = useCallback(
    (conversationId: string, body: string, senderRole: 'buyer' | 'admin') => {
      if (!body.trim()) return;
      const now = new Date().toISOString();
      const senderName =
        senderRole === 'admin'
          ? `${state.storeSettings.ownerName} (LogoStore)`
          : currentUser?.name || 'Customer';

      setState((prev) => ({
        ...prev,
        conversations: prev.conversations.map((conv) => {
          if (conv.id !== conversationId) return conv;
          return {
            ...conv,
            updatedAt: now,
            unreadForBuyer: senderRole === 'admin' ? conv.unreadForBuyer + 1 : 0,
            unreadForAdmin: senderRole === 'buyer' ? conv.unreadForAdmin + 1 : 0,
            messages: [
              ...conv.messages,
              {
                id: `msg-${Date.now()}`,
                conversationId,
                senderRole,
                senderName,
                body: body.trim(),
                sentAt: now,
                read: false,
              },
            ],
          };
        }),
      }));
    },
    [currentUser, state.storeSettings.ownerName]
  );

  const startConversation = useCallback(
    (subject: string, body: string, product?: LogoProduct): string => {
      const now = new Date().toISOString();
      const id = `conv-${Date.now()}`;
      const buyerName = currentUser?.name || 'Guest Inquiry';
      const buyerEmail = currentUser?.email || 'guest@example.com';

      const newConv: Conversation = {
        id,
        buyerId: currentUser?.id || 'user-buyer-1',
        buyerName,
        buyerEmail,
        subject: subject.trim(),
        productId: product?.id,
        productTitle: product?.title,
        unreadForBuyer: 0,
        unreadForAdmin: 1,
        updatedAt: now,
        messages: [
          {
            id: `msg-${Date.now()}`,
            conversationId: id,
            senderRole: 'buyer',
            senderName: buyerName,
            body: body.trim(),
            sentAt: now,
            read: false,
          },
        ],
      };

      setState((prev) => ({
        ...prev,
        conversations: [newConv, ...prev.conversations],
      }));
      notify('Message sent', 'Your inquiry has been delivered to the studio.', 'success');
      return id;
    },
    [currentUser, notify]
  );

  const markConversationRead = useCallback((conversationId: string, role: 'buyer' | 'admin') => {
    setState((prev) => ({
      ...prev,
      conversations: prev.conversations.map((c) =>
        c.id === conversationId
          ? {
              ...c,
              unreadForBuyer: role === 'buyer' ? 0 : c.unreadForBuyer,
              unreadForAdmin: role === 'admin' ? 0 : c.unreadForAdmin,
            }
          : c
      ),
    }));
  }, []);

  const saveProduct = useCallback(
    (product: LogoProduct) => {
      setState((prev) => {
        const exists = prev.products.some((p) => p.id === product.id);
        const nextProducts = exists
          ? prev.products.map((p) => (p.id === product.id ? product : p))
          : [product, ...prev.products];
        return { ...prev, products: nextProducts };
      });
      notify('Product saved', `${product.title} has been updated in the catalog.`, 'success');
    },
    [notify]
  );

  const deleteProduct = useCallback(
    (productId: string) => {
      setState((prev) => ({
        ...prev,
        products: prev.products.filter((p) => p.id !== productId),
      }));
      notify('Product deleted', 'The logo has been removed from the catalog.');
    },
    [notify]
  );

  const saveCategory = useCallback(
    (category: Category) => {
      setState((prev) => {
        const exists = prev.categories.some((c) => c.id === category.id);
        const nextCategories = exists
          ? prev.categories.map((c) => (c.id === category.id ? category : c))
          : [...prev.categories, category];
        return { ...prev, categories: nextCategories };
      });
      notify('Category saved', category.name, 'success');
    },
    [notify]
  );

  const deleteCategory = useCallback(
    (categoryId: string) => {
      setState((prev) => ({
        ...prev,
        categories: prev.categories.filter((c) => c.id !== categoryId),
      }));
      notify('Category removed');
    },
    [notify]
  );

  const saveCollection = useCallback(
    (collection: Collection) => {
      setState((prev) => {
        const exists = prev.collections.some((c) => c.id === collection.id);
        const nextCollections = exists
          ? prev.collections.map((c) => (c.id === collection.id ? collection : c))
          : [...prev.collections, collection];
        return { ...prev, collections: nextCollections };
      });
      notify('Collection saved', collection.title, 'success');
    },
    [notify]
  );

  const refundOrder = useCallback(
    (orderId: string) => {
      setState((prev) => ({
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === orderId ? { ...o, paymentStatus: 'refunded' } : o
        ),
        licenses: prev.licenses.map((l) =>
          l.orderId === orderId ? { ...l, verificationStatus: 'revoked' } : l
        ),
      }));
      notify('Order refunded', 'Payment marked refunded and linked license revoked.');
    },
    [notify]
  );

  const updateLicenseStatus = useCallback(
    (licenseId: string, status: LicenseVerificationStatus) => {
      setState((prev) => ({
        ...prev,
        licenses: prev.licenses.map((l) =>
          l.id === licenseId ? { ...l, verificationStatus: status } : l
        ),
      }));
      notify('License status updated', `Status set to ${status}.`, 'success');
    },
    [notify]
  );

  const updateStoreSettings = useCallback(
    (settings: StoreSettings) => {
      setState((prev) => ({ ...prev, storeSettings: settings }));
      notify('Store settings saved', 'Configuration updated successfully.', 'success');
    },
    [notify]
  );

  const value: StoreContextValue = {
    route,
    navigate,
    theme: state.theme,
    toggleTheme,
    users: state.users,
    currentUser,
    products: state.products,
    categories: state.categories,
    collections: state.collections,
    orders: state.orders,
    licenses: state.licenses,
    favorites: state.favorites,
    cart: state.cart,
    cartTotals,
    conversations: state.conversations,
    storeSettings: state.storeSettings,
    lastOrder,
    toasts,
    notify,
    dismissToast,
    loginWithEmail,
    switchDemoRole,
    registerAccount,
    logout,
    updateProfile,
    toggleFavorite,
    addToCart,
    updateCartLicense,
    removeFromCart,
    clearCart,
    completeCheckout,
    downloadLogoAsset,
    downloadLicenseCertificate,
    sendMessage,
    startConversation,
    markConversationRead,
    saveProduct,
    deleteProduct,
    saveCategory,
    deleteCategory,
    saveCollection,
    refundOrder,
    updateLicenseStatus,
    updateStoreSettings,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
