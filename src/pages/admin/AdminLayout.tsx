import React from 'react';
import {
  BarChart3,
  FileCheck2,
  FolderKanban,
  Layers,
  LayoutDashboard,
  MessageSquare,
  Package,
  Receipt,
  Settings,
  Users,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { cn, formatCurrency, formatDate } from '../../lib/utils';
import { Button, StatusLabel } from '../../components/ui/Primitives';

export const AdminLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { route, navigate, currentUser, switchDemoRole } = useStore();

  if (!currentUser || currentUser.role !== 'admin') {
    return (
      <div className="max-w-[560px] mx-auto px-4 py-16">
        <div className="rounded-xl border border-[#E5E5E5] dark:border-[#262624] bg-[#FFFFFF] dark:bg-[#171716] p-8 text-center">
          <p className="text-xs font-medium text-[#FA6D45]">Store Owner Access Required</p>
          <h1 className="mt-2 font-display text-2xl font-bold text-[#171717] dark:text-[#F5F5F4]">
            LogoStore Admin Console
          </h1>
          <p className="mt-2 text-sm text-[#737373] dark:text-[#A3A3A3] leading-relaxed">
            This workspace is restricted to the store owner ({currentUser ? `currently signed in as ${currentUser.name}` : 'not signed in'}). Switch to the Store Owner session to manage catalog inventory, orders, and licenses.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button
              variant="accent"
              onClick={() => switchDemoRole('admin')}
              data-testid="switch-to-owner-btn"
            >
              Sign in as Store Owner (Julian Vance)
            </Button>
            <Button variant="outline" onClick={() => navigate('/')}>
              Back to Storefront
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const navItems = [
    { label: 'Overview', path: '/admin', icon: LayoutDashboard },
    { label: 'Products', path: '/admin/products', icon: Package },
    { label: 'Categories', path: '/admin/categories', icon: Layers },
    { label: 'Collections', path: '/admin/collections', icon: FolderKanban },
    { label: 'Orders', path: '/admin/orders', icon: Receipt },
    { label: 'Customers', path: '/admin/customers', icon: Users },
    { label: 'Licenses', path: '/admin/licenses', icon: FileCheck2 },
    { label: 'Messages', path: '/admin/messages', icon: MessageSquare },
    { label: 'Analytics', path: '/admin/analytics', icon: BarChart3 },
    { label: 'Store Settings', path: '/admin/settings', icon: Settings },
  ];

  const isActive = (path: string) => {
    if (path === '/admin') return route === '/admin';
    return route === path || route.startsWith(path + '/');
  };

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <aside className="lg:col-span-3 xl:col-span-2 lg:sticky lg:top-24 rounded-xl border border-[#E5E5E5] dark:border-[#262624] bg-[#FFFFFF] dark:bg-[#171716] p-3">
          <div className="px-3 py-2.5 mb-2 border-b border-[#E5E5E5] dark:border-[#262624]">
            <p className="text-[11px] font-medium text-[#FA6D45]">Store Owner Console</p>
            <p className="text-sm font-semibold text-[#171717] dark:text-[#F5F5F4] truncate">
              {currentUser.name}
            </p>
          </div>
          <nav className="flex lg:flex-col gap-1 overflow-x-auto pb-1 lg:pb-0" aria-label="Admin dashboard navigation">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.path);
              return (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => navigate(item.path)}
                  className={cn(
                    'flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer text-left',
                    active
                      ? 'bg-[#171717] text-white dark:bg-[#F5F5F4] dark:text-[#171717]'
                      : 'text-[#737373] hover:text-[#171717] hover:bg-[#F8F8F7] dark:text-[#A3A3A3] dark:hover:text-[#F5F5F4] dark:hover:bg-[#262624]'
                  )}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  {item.label}
                </button>
              );
            })}
          </nav>
          <div className="mt-3 pt-3 border-t border-[#E5E5E5] dark:border-[#262624] hidden lg:block">
            <button
              type="button"
              onClick={() => {
                switchDemoRole('buyer');
                navigate('/');
              }}
              className="w-full text-left px-3 py-1.5 text-[11px] text-[#737373] hover:text-[#171717] dark:hover:text-[#F5F5F4] cursor-pointer"
            >
              Return to Public Storefront
            </button>
          </div>
        </aside>

        <div className="lg:col-span-9 xl:col-span-10 min-w-0">{children}</div>
      </div>
    </div>
  );
};

export const AdminOverviewView: React.FC = () => {
  const { orders, products, navigate } = useStore();

  const paidOrders = orders.filter((o) => o.paymentStatus === 'paid');
  const totalRevenue = paidOrders.reduce((sum, o) => sum + o.total, 0);
  const publishedCount = products.filter((p) => p.status === 'published').length;
  const exclusiveSoldCount = products.filter((p) => p.status === 'sold_exclusive').length;

  const monthlySeries = [
    { month: 'Jul', revenue: 1850 },
    { month: 'Aug', revenue: 2420 },
    { month: 'Sep', revenue: 3180 },
    { month: 'Oct', revenue: 2890 },
    { month: 'Nov', revenue: 3940 },
    { month: 'Dec', revenue: totalRevenue + 2100 },
  ];
  const maxRevenue = Math.max(...monthlySeries.map((m) => m.revenue), 1);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#171717] dark:text-[#F5F5F4]">
            Studio Overview
          </h1>
          <p className="mt-1 text-sm text-[#737373]">
            Single-owner storefront performance, product inventory, and recent PayPal settlements.
          </p>
        </div>
        <Button variant="accent" size="sm" onClick={() => navigate('/admin/products/new')}>
          Add New Logo
        </Button>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-xl border border-[#E5E5E5] dark:border-[#262624] bg-[#FFFFFF] dark:bg-[#171716]">
          <p className="text-xs text-[#737373]">Gross Revenue</p>
          <p className="mt-1 font-display text-2xl font-bold text-[#171717] dark:text-[#F5F5F4] tabular-nums">
            {formatCurrency(totalRevenue)}
          </p>
        </div>
        <div className="p-5 rounded-xl border border-[#E5E5E5] dark:border-[#262624] bg-[#FFFFFF] dark:bg-[#171716]">
          <p className="text-xs text-[#737373]">Completed Orders</p>
          <p className="mt-1 font-display text-2xl font-bold text-[#171717] dark:text-[#F5F5F4] tabular-nums">
            {paidOrders.length}
          </p>
        </div>
        <div className="p-5 rounded-xl border border-[#E5E5E5] dark:border-[#262624] bg-[#FFFFFF] dark:bg-[#171716]">
          <p className="text-xs text-[#737373]">Active Catalog Marks</p>
          <p className="mt-1 font-display text-2xl font-bold text-[#171717] dark:text-[#F5F5F4] tabular-nums">
            {publishedCount}
          </p>
        </div>
        <div className="p-5 rounded-xl border border-[#E5E5E5] dark:border-[#262624] bg-[#FFFFFF] dark:bg-[#171716]">
          <p className="text-xs text-[#737373]">Exclusive Buyouts</p>
          <p className="mt-1 font-display text-2xl font-bold text-[#FA6D45] tabular-nums">
            {exclusiveSoldCount}
          </p>
        </div>
      </div>

      {/* Sales Chart + Recent Orders */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 rounded-xl border border-[#E5E5E5] dark:border-[#262624] bg-[#FFFFFF] dark:bg-[#171716] p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-display text-base font-semibold text-[#171717] dark:text-[#F5F5F4]">
              Monthly Revenue (USD)
            </h2>
            <button
              type="button"
              onClick={() => navigate('/admin/analytics')}
              className="text-xs text-[#737373] hover:text-[#171717] dark:hover:text-[#F5F5F4] cursor-pointer"
            >
              Full analytics
            </button>
          </div>
          <div className="h-52 flex items-end gap-4 pt-4 border-b border-[#E5E5E5] dark:border-[#262624] pb-3">
            {monthlySeries.map((pt, idx) => {
              const heightPct = Math.round((pt.revenue / maxRevenue) * 100);
              const isCurrent = idx === monthlySeries.length - 1;
              return (
                <div key={pt.month} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                  <span className="text-[11px] font-mono-tabular text-[#737373]">
                    {formatCurrency(pt.revenue)}
                  </span>
                  <div
                    className={cn(
                      'w-full max-w-[44px] rounded-t-md transition-all',
                      isCurrent ? 'bg-[#FA6D45]' : 'bg-[#171717] dark:bg-[#F5F5F4]'
                    )}
                    style={{ height: `${Math.max(12, heightPct)}%` }}
                  />
                  <span className="text-xs font-medium text-[#737373]">{pt.month}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-6 rounded-xl border border-[#E5E5E5] dark:border-[#262624] bg-[#FFFFFF] dark:bg-[#171716] p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-base font-semibold text-[#171717] dark:text-[#F5F5F4]">
              Recent Orders
            </h2>
            <button
              type="button"
              onClick={() => navigate('/admin/orders')}
              className="text-xs text-[#737373] hover:text-[#171717] dark:hover:text-[#F5F5F4] cursor-pointer"
            >
              Manage all
            </button>
          </div>
          <div className="divide-y divide-[#E5E5E5] dark:divide-[#262624]">
            {orders.slice(0, 5).map((ord) => (
              <div key={ord.id} className="py-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[#171717] dark:text-[#F5F5F4] truncate">
                    {ord.customerName}
                  </p>
                  <p className="text-xs text-[#737373]">
                    <span className="font-mono-tabular">{ord.orderNumber}</span> · {formatDate(ord.createdAt)}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-sm font-semibold tabular-nums text-[#171717] dark:text-[#F5F5F4]">
                    {formatCurrency(ord.total)}
                  </p>
                  <StatusLabel tone={ord.paymentStatus === 'paid' ? 'success' : 'error'}>
                    {ord.paymentStatus}
                  </StatusLabel>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export const AdminAnalyticsView: React.FC = () => {
  const { orders, products } = useStore();

  const paidOrders = orders.filter((o) => o.paymentStatus === 'paid');
  const totalRevenue = paidOrders.reduce((sum, o) => sum + o.total, 0);
  const avgOrderValue = paidOrders.length > 0 ? Math.round(totalRevenue / paidOrders.length) : 0;
  const topProducts = [...products].sort((a, b) => b.salesCount - a.salesCount).slice(0, 6);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#171717] dark:text-[#F5F5F4]">
          Sales Analytics
        </h1>
        <p className="mt-1 text-sm text-[#737373]">
          Revenue trends, average order value, and best-performing vector marks.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-xl border border-[#E5E5E5] dark:border-[#262624] bg-[#FFFFFF] dark:bg-[#171716]">
          <p className="text-xs text-[#737373]">Settled Revenue</p>
          <p className="mt-1 font-display text-2xl font-bold tabular-nums text-[#171717] dark:text-[#F5F5F4]">
            {formatCurrency(totalRevenue)}
          </p>
        </div>
        <div className="p-5 rounded-xl border border-[#E5E5E5] dark:border-[#262624] bg-[#FFFFFF] dark:bg-[#171716]">
          <p className="text-xs text-[#737373]">Total Orders</p>
          <p className="mt-1 font-display text-2xl font-bold tabular-nums text-[#171717] dark:text-[#F5F5F4]">
            {orders.length}
          </p>
        </div>
        <div className="p-5 rounded-xl border border-[#E5E5E5] dark:border-[#262624] bg-[#FFFFFF] dark:bg-[#171716]">
          <p className="text-xs text-[#737373]">Average Order Value</p>
          <p className="mt-1 font-display text-2xl font-bold tabular-nums text-[#171717] dark:text-[#F5F5F4]">
            {formatCurrency(avgOrderValue)}
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-[#E5E5E5] dark:border-[#262624] bg-[#FFFFFF] dark:bg-[#171716] overflow-x-auto">
        <div className="px-6 py-4 border-b border-[#E5E5E5] dark:border-[#262624]">
          <h2 className="font-display text-base font-semibold text-[#171717] dark:text-[#F5F5F4]">
            Best-Selling Logo Marks
          </h2>
        </div>
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#E5E5E5] dark:border-[#262624] text-xs text-[#737373]">
              <th className="py-3 px-5 font-medium">Logo Title</th>
              <th className="py-3 px-5 font-medium">Category</th>
              <th className="py-3 px-5 font-medium text-right">Licenses Sold</th>
              <th className="py-3 px-5 font-medium text-right">Non-Exclusive Price</th>
              <th className="py-3 px-5 font-medium text-right">Exclusive Price</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E5E5] dark:divide-[#262624] text-sm">
            {topProducts.map((p) => (
              <tr key={p.id}>
                <td className="py-3 px-5 font-medium text-[#171717] dark:text-[#F5F5F4]">{p.title}</td>
                <td className="py-3 px-5 text-xs text-[#737373]">{p.categoryName}</td>
                <td className="py-3 px-5 text-right font-mono-tabular">{p.salesCount}</td>
                <td className="py-3 px-5 text-right font-mono-tabular">
                  {formatCurrency(p.nonExclusivePrice)}
                </td>
                <td className="py-3 px-5 text-right font-mono-tabular">
                  {formatCurrency(p.exclusivePrice)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
