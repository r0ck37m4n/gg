import React from 'react';
import { StoreProvider, useStore } from './context/StoreContext';
import { SiteFooter, SiteHeader } from './components/SiteLayout';
import { Toaster } from './components/ui/Feedback';
import { HomePage } from './pages/storefront/HomePage';
import { ExplorePage } from './pages/storefront/ExplorePage';
import { CollectionsPage } from './pages/storefront/CollectionsPage';
import { LogoDetailPage } from './pages/storefront/LogoDetailPage';
import { AboutPage, ContactPage, FaqPage } from './pages/storefront/InfoPages';
import {
  ForgotPasswordPage,
  LoginPage,
  RegisterPage,
  ResetPasswordPage,
} from './pages/auth/AuthPages';
import {
  CartPage,
  CheckoutPage,
  PaymentFailedPage,
  PaymentSuccessPage,
} from './pages/checkout/CheckoutPages';
import { BuyerDashboardRouter } from './pages/buyer/BuyerDashboard';
import { AdminAnalyticsView, AdminLayout, AdminOverviewView } from './pages/admin/AdminLayout';
import {
  AdminCategoriesView,
  AdminCollectionsView,
  AdminProductEditorView,
  AdminProductsView,
} from './pages/admin/AdminCatalogPages';
import {
  AdminCustomersView,
  AdminLicensesView,
  AdminMessagesView,
  AdminOrdersView,
  AdminStoreSettingsView,
} from './pages/admin/AdminOperationsPages';

const AppRouter: React.FC = () => {
  const { route } = useStore();
  const pathname = route.split('?')[0] || '/';

  let content: React.ReactNode;

  if (pathname === '/') {
    content = <HomePage />;
  } else if (pathname === '/explore') {
    content = <ExplorePage />;
  } else if (pathname.startsWith('/categories/')) {
    const slug = pathname.replace('/categories/', '');
    content = <ExplorePage categorySlug={slug} />;
  } else if (pathname === '/collections') {
    content = <CollectionsPage />;
  } else if (pathname.startsWith('/collections/')) {
    const slug = pathname.replace('/collections/', '');
    content = <CollectionsPage collectionSlug={slug} />;
  } else if (pathname.startsWith('/logos/')) {
    const slug = pathname.replace('/logos/', '');
    content = <LogoDetailPage slug={slug} />;
  } else if (pathname === '/about') {
    content = <AboutPage />;
  } else if (pathname === '/contact') {
    content = <ContactPage />;
  } else if (pathname === '/faq') {
    content = <FaqPage />;
  } else if (pathname === '/auth/login') {
    content = <LoginPage />;
  } else if (pathname === '/auth/register') {
    content = <RegisterPage />;
  } else if (pathname === '/auth/forgot-password') {
    content = <ForgotPasswordPage />;
  } else if (pathname === '/auth/reset-password') {
    content = <ResetPasswordPage />;
  } else if (pathname === '/cart') {
    content = <CartPage />;
  } else if (pathname === '/checkout') {
    content = <CheckoutPage />;
  } else if (pathname === '/checkout/success') {
    content = <PaymentSuccessPage />;
  } else if (pathname === '/checkout/failed') {
    content = <PaymentFailedPage />;
  } else if (pathname === '/dashboard' || pathname.startsWith('/dashboard/')) {
    content = <BuyerDashboardRouter />;
  } else if (pathname === '/admin') {
    content = (
      <AdminLayout>
        <AdminOverviewView />
      </AdminLayout>
    );
  } else if (pathname === '/admin/products') {
    content = (
      <AdminLayout>
        <AdminProductsView />
      </AdminLayout>
    );
  } else if (pathname === '/admin/products/new') {
    content = (
      <AdminLayout>
        <AdminProductEditorView />
      </AdminLayout>
    );
  } else if (pathname.startsWith('/admin/products/') && pathname.endsWith('/edit')) {
    const productId = pathname.replace('/admin/products/', '').replace('/edit', '');
    content = (
      <AdminLayout>
        <AdminProductEditorView productId={productId} />
      </AdminLayout>
    );
  } else if (pathname === '/admin/categories') {
    content = (
      <AdminLayout>
        <AdminCategoriesView />
      </AdminLayout>
    );
  } else if (pathname === '/admin/collections') {
    content = (
      <AdminLayout>
        <AdminCollectionsView />
      </AdminLayout>
    );
  } else if (pathname === '/admin/orders') {
    content = (
      <AdminLayout>
        <AdminOrdersView />
      </AdminLayout>
    );
  } else if (pathname === '/admin/customers') {
    content = (
      <AdminLayout>
        <AdminCustomersView />
      </AdminLayout>
    );
  } else if (pathname === '/admin/licenses') {
    content = (
      <AdminLayout>
        <AdminLicensesView />
      </AdminLayout>
    );
  } else if (pathname === '/admin/messages') {
    content = (
      <AdminLayout>
        <AdminMessagesView />
      </AdminLayout>
    );
  } else if (pathname === '/admin/analytics') {
    content = (
      <AdminLayout>
        <AdminAnalyticsView />
      </AdminLayout>
    );
  } else if (pathname === '/admin/settings') {
    content = (
      <AdminLayout>
        <AdminStoreSettingsView />
      </AdminLayout>
    );
  } else {
    content = <HomePage />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFFFF] text-[#171717] dark:bg-[#0F0F0E] dark:text-[#F5F5F4]">
      <SiteHeader />
      <main className="flex-1">{content}</main>
      <SiteFooter />
      <Toaster />
    </div>
  );
};

export default function App() {
  return (
    <StoreProvider>
      <AppRouter />
    </StoreProvider>
  );
}
