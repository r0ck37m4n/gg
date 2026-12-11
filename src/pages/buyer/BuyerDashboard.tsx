import React, { useMemo, useState } from 'react';
import {
  Download,
  FileCheck2,
  Heart,
  LayoutDashboard,
  MessageSquare,
  Receipt,
  Send,
  Settings,
  ShoppingBag,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { LogoArtwork } from '../../components/LogoArtwork';
import { ProductCard } from '../../components/ProductCard';
import { Breadcrumbs, Button, Input, Label, StatusLabel } from '../../components/ui/Primitives';
import { EmptyState } from '../../components/ui/Feedback';
import { cn, formatCurrency, formatDate } from '../../lib/utils';

export const BuyerDashboardRouter: React.FC = () => {
  const { route, navigate, currentUser, switchDemoRole } = useStore();

  if (!currentUser) {
    return (
      <div className="max-w-[720px] mx-auto px-4 py-16">
        <EmptyState
          title="Sign in to view your Buyer Dashboard"
          description="Access purchased logos, license certificates, saved favorites, and studio messages."
          actionLabel="Sign in (or Load Buyer Demo)"
          onAction={() => {
            switchDemoRole('buyer');
            navigate('/dashboard');
          }}
        />
      </div>
    );
  }

  const navItems = [
    { label: 'Overview', path: '/dashboard', icon: LayoutDashboard },
    { label: 'My Purchases', path: '/dashboard/purchases', icon: ShoppingBag },
    { label: 'Licenses', path: '/dashboard/licenses', icon: FileCheck2 },
    { label: 'Favorites', path: '/dashboard/favorites', icon: Heart },
    { label: 'Orders', path: '/dashboard/orders', icon: Receipt },
    { label: 'Messages', path: '/dashboard/messages', icon: MessageSquare },
    { label: 'Account Settings', path: '/dashboard/settings', icon: Settings },
  ];

  const isActive = (path: string) => {
    if (path === '/dashboard') return route === '/dashboard';
    return route === path || route.startsWith(path + '/');
  };

  let view: React.ReactNode = <BuyerOverviewView />;
  if (route === '/dashboard/purchases') {
    view = <BuyerPurchasesView />;
  } else if (route === '/dashboard/licenses' || route.startsWith('/dashboard/licenses/')) {
    const licId = route.split('/dashboard/licenses/')[1];
    view = <BuyerLicensesView selectedLicenseId={licId} />;
  } else if (route === '/dashboard/favorites') {
    view = <BuyerFavoritesView />;
  } else if (route === '/dashboard/orders' || route.startsWith('/dashboard/orders/')) {
    const orderId = route.split('/dashboard/orders/')[1];
    view = <BuyerOrdersView selectedOrderId={orderId} />;
  } else if (route === '/dashboard/messages') {
    view = <BuyerMessagesView />;
  } else if (route === '/dashboard/settings') {
    view = <BuyerSettingsView />;
  }

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <aside className="lg:col-span-3 lg:sticky lg:top-24 rounded-xl border border-[#E5E5E5] dark:border-[#262624] bg-[#FFFFFF] dark:bg-[#171716] p-3">
          <div className="px-3 py-2.5 mb-2 border-b border-[#E5E5E5] dark:border-[#262624]">
            <p className="text-xs text-[#737373]">Buyer Account</p>
            <p className="text-sm font-semibold text-[#171717] dark:text-[#F5F5F4] truncate">
              {currentUser.name}
            </p>
          </div>
          <nav className="flex lg:flex-col gap-1 overflow-x-auto pb-1 lg:pb-0" aria-label="Buyer dashboard navigation">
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
        </aside>

        <div className="lg:col-span-9 min-w-0">{view}</div>
      </div>
    </div>
  );
};

const BuyerOverviewView: React.FC = () => {
  const { currentUser, orders, licenses, favorites, conversations, navigate, downloadLogoAsset, theme } =
    useStore();

  const myOrders = orders.filter((o) => o.userId === currentUser?.id);
  const myLicenses = licenses.filter((l) => l.userId === currentUser?.id);
  const unreadMessages = conversations
    .filter((c) => c.buyerId === currentUser?.id)
    .reduce((sum, c) => sum + c.unreadForBuyer, 0);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#171717] dark:text-[#F5F5F4]">
          Welcome back, {currentUser?.name.split(' ')[0]}
        </h1>
        <p className="mt-1 text-sm text-[#737373] dark:text-[#A3A3A3]">
          Manage your licensed brand marks, vector downloads, and studio conversations.
        </p>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl border border-[#E5E5E5] dark:border-[#262624] bg-[#FFFFFF] dark:bg-[#171716]">
          <p className="text-xs text-[#737373]">Total Purchases</p>
          <p className="mt-1 font-display text-2xl font-bold text-[#171717] dark:text-[#F5F5F4] tabular-nums">
            {myOrders.length}
          </p>
        </div>
        <div className="p-4 rounded-xl border border-[#E5E5E5] dark:border-[#262624] bg-[#FFFFFF] dark:bg-[#171716]">
          <p className="text-xs text-[#737373]">Active Licenses</p>
          <p className="mt-1 font-display text-2xl font-bold text-[#171717] dark:text-[#F5F5F4] tabular-nums">
            {myLicenses.length}
          </p>
        </div>
        <div className="p-4 rounded-xl border border-[#E5E5E5] dark:border-[#262624] bg-[#FFFFFF] dark:bg-[#171716]">
          <p className="text-xs text-[#737373]">Saved Favorites</p>
          <p className="mt-1 font-display text-2xl font-bold text-[#171717] dark:text-[#F5F5F4] tabular-nums">
            {favorites.length}
          </p>
        </div>
        <div className="p-4 rounded-xl border border-[#E5E5E5] dark:border-[#262624] bg-[#FFFFFF] dark:bg-[#171716]">
          <p className="text-xs text-[#737373]">Unread Messages</p>
          <p className="mt-1 font-display text-2xl font-bold text-[#FA6D45] tabular-nums">
            {unreadMessages}
          </p>
        </div>
      </div>

      {/* Recent Purchases */}
      <div className="rounded-xl border border-[#E5E5E5] dark:border-[#262624] bg-[#FFFFFF] dark:bg-[#171716] p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-lg font-semibold text-[#171717] dark:text-[#F5F5F4]">
            Recent Purchases
          </h2>
          <Button variant="ghost" size="sm" onClick={() => navigate('/dashboard/purchases')}>
            View all
          </Button>
        </div>

        {myLicenses.length === 0 ? (
          <EmptyState
            title="No purchases yet"
            description="Your licensed logos and downloadable source archives will appear here."
            actionLabel="Explore Catalog"
            onAction={() => navigate('/explore')}
          />
        ) : (
          <div className="divide-y divide-[#E5E5E5] dark:divide-[#262624]">
            {myLicenses.slice(0, 4).map((lic) => (
              <div key={lic.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-12 rounded-lg bg-[#F8F8F7] dark:bg-[#1E1E1C] border border-[#E5E5E5] dark:border-[#262624] flex items-center justify-center p-2 shrink-0">
                    <LogoArtwork svgId={lic.svgId} surface={theme} className="w-full h-full" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#171717] dark:text-[#F5F5F4]">
                      {lic.productTitle}
                    </p>
                    <p className="text-xs text-[#737373]">
                      {lic.licenseType === 'exclusive' ? 'Exclusive' : 'Non-Exclusive'} ·{' '}
                      <span className="font-mono-tabular">{lic.orderNumber}</span> · {formatDate(lic.issuedAt)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => navigate(`/dashboard/licenses/${lic.id}`)}
                  >
                    License Details
                  </Button>
                  <Button
                    size="sm"
                    variant="primary"
                    onClick={() =>
                      downloadLogoAsset(lic.svgId, lic.productSlug, 'SVG', lic.licenseNumber)
                    }
                  >
                    <Download className="w-3.5 h-3.5" />
                    SVG
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const BuyerPurchasesView: React.FC = () => {
  const { currentUser, licenses, navigate, downloadLogoAsset, theme } = useStore();
  const myLicenses = licenses.filter((l) => l.userId === currentUser?.id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#171717] dark:text-[#F5F5F4]">
          My Purchases
        </h1>
        <p className="mt-1 text-sm text-[#737373]">
          Download your master vector files (AI, EPS, SVG, PDF) or inspect license documentation.
        </p>
      </div>

      {myLicenses.length === 0 ? (
        <EmptyState
          title="No purchased logos"
          description="Once you acquire a logo license, all source formats will remain permanently available here."
          actionLabel="Browse Logos"
          onAction={() => navigate('/explore')}
        />
      ) : (
        <div className="rounded-xl border border-[#E5E5E5] dark:border-[#262624] bg-[#FFFFFF] dark:bg-[#171716] overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E5E5E5] dark:border-[#262624] text-xs text-[#737373]">
                <th className="py-3.5 px-4 font-medium">Logo</th>
                <th className="py-3.5 px-4 font-medium">Order ID</th>
                <th className="py-3.5 px-4 font-medium">License Type</th>
                <th className="py-3.5 px-4 font-medium">Date</th>
                <th className="py-3.5 px-4 font-medium text-right">Downloads</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E5E5] dark:divide-[#262624] text-sm">
              {myLicenses.map((lic) => (
                <tr key={lic.id} className="hover:bg-[#F8F8F7]/60 dark:hover:bg-[#1E1E1C]/60">
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-9 rounded-md bg-[#F8F8F7] dark:bg-[#1E1E1C] border border-[#E5E5E5] dark:border-[#262624] p-1.5 shrink-0">
                        <LogoArtwork svgId={lic.svgId} surface={theme} className="w-full h-full" />
                      </div>
                      <button
                        type="button"
                        onClick={() => navigate(`/dashboard/licenses/${lic.id}`)}
                        className="font-medium text-[#171717] dark:text-[#F5F5F4] hover:underline cursor-pointer"
                      >
                        {lic.productTitle}
                      </button>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 font-mono-tabular text-xs">
                    <button
                      type="button"
                      onClick={() => navigate(`/dashboard/orders/${lic.orderId}`)}
                      className="hover:underline cursor-pointer"
                    >
                      {lic.orderNumber}
                    </button>
                  </td>
                  <td className="py-3.5 px-4 text-xs">
                    {lic.licenseType === 'exclusive' ? 'Exclusive' : 'Non-Exclusive'}
                  </td>
                  <td className="py-3.5 px-4 text-xs text-[#737373] tabular-nums">
                    {formatDate(lic.issuedAt)}
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      {lic.includedFiles.map((fmt) => (
                        <button
                          key={fmt}
                          type="button"
                          onClick={() =>
                            downloadLogoAsset(lic.svgId, lic.productSlug, fmt, lic.licenseNumber)
                          }
                          className="px-2 py-1 text-[11px] font-medium rounded border border-[#E5E5E5] dark:border-[#2E2E2B] hover:bg-[#171717] hover:text-white dark:hover:bg-[#F5F5F4] dark:hover:text-[#171717] transition-colors cursor-pointer"
                        >
                          {fmt}
                        </button>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

const BuyerLicensesView: React.FC<{ selectedLicenseId?: string }> = ({ selectedLicenseId }) => {
  const { currentUser, licenses, downloadLicenseCertificate, navigate, theme } = useStore();
  const myLicenses = licenses.filter((l) => l.userId === currentUser?.id);
  const selected = selectedLicenseId
    ? myLicenses.find((l) => l.id === selectedLicenseId) || licenses.find((l) => l.id === selectedLicenseId)
    : myLicenses[0];

  if (!selected) {
    return (
      <EmptyState
        title="No license records found"
        description="Purchase a logo mark to generate an official commercial license certificate."
        actionLabel="Explore Logos"
        onAction={() => navigate('/explore')}
      />
    );
  }

  return (
    <div className="space-y-6">
      <Breadcrumbs
        items={[
          { label: 'Buyer Dashboard', onClick: () => navigate('/dashboard') },
          { label: 'License Details' },
        ]}
      />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#171717] dark:text-[#F5F5F4]">
            License Certificate — {selected.productTitle}
          </h1>
          <p className="mt-1 text-xs font-mono-tabular text-[#737373]">
            {selected.licenseNumber} · Order {selected.orderNumber}
          </p>
        </div>
        <Button variant="primary" size="sm" onClick={() => downloadLicenseCertificate(selected)}>
          <Download className="w-3.5 h-3.5" />
          Download Certificate
        </Button>
      </div>

      {myLicenses.length > 1 && (
        <div className="flex flex-wrap gap-2">
          {myLicenses.map((lic) => (
            <button
              key={lic.id}
              type="button"
              onClick={() => navigate(`/dashboard/licenses/${lic.id}`)}
              className={cn(
                'px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer',
                lic.id === selected.id
                  ? 'border-[#171717] dark:border-[#F5F5F4] bg-[#F8F8F7] dark:bg-[#1E1E1C]'
                  : 'border-[#E5E5E5] dark:border-[#262624] text-[#737373]'
              )}
            >
              {lic.productTitle} ({lic.licenseNumber})
            </button>
          ))}
        </div>
      )}

      <div className="rounded-xl border border-[#E5E5E5] dark:border-[#262624] bg-[#FFFFFF] dark:bg-[#171716] p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
        <div className="md:col-span-4 aspect-[4/3] rounded-xl bg-[#F8F8F7] dark:bg-[#1E1E1C] border border-[#E5E5E5] dark:border-[#262624] flex items-center justify-center p-6">
          <LogoArtwork svgId={selected.svgId} surface={theme} className="w-36 h-24" />
        </div>
        <dl className="md:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div>
            <dt className="text-xs text-[#737373]">License ID</dt>
            <dd className="mt-0.5 font-mono-tabular font-semibold text-[#171717] dark:text-[#F5F5F4]">
              {selected.licenseNumber}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[#737373]">Ownership Verification</dt>
            <dd className="mt-0.5">
              <StatusLabel tone={selected.verificationStatus === 'revoked' ? 'error' : 'success'}>
                {selected.verificationStatus === 'revoked'
                  ? 'Revoked / Refunded'
                  : 'Verified Active License'}
              </StatusLabel>
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[#737373]">License Tier</dt>
            <dd className="mt-0.5 font-medium text-[#171717] dark:text-[#F5F5F4]">
              {selected.licenseType === 'exclusive'
                ? 'Exclusive Commercial License'
                : 'Non-Exclusive Commercial License'}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[#737373]">Issued Date</dt>
            <dd className="mt-0.5 font-medium text-[#171717] dark:text-[#F5F5F4]">
              {formatDate(selected.issuedAt)}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[#737373]">Licensee</dt>
            <dd className="mt-0.5 font-medium text-[#171717] dark:text-[#F5F5F4]">
              {selected.holderName}
              {selected.companyName ? ` (${selected.companyName})` : ''}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[#737373]">Registered Email</dt>
            <dd className="mt-0.5 font-medium text-[#171717] dark:text-[#F5F5F4]">
              {selected.holderEmail}
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
};

const BuyerFavoritesView: React.FC = () => {
  const { products, favorites, navigate } = useStore();
  const favProducts = products.filter((p) => favorites.includes(p.id));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#171717] dark:text-[#F5F5F4]">
          Saved Favorites
        </h1>
        <p className="mt-1 text-sm text-[#737373]">
          Shortlist candidate marks for stakeholder review before licensing.
        </p>
      </div>

      {favProducts.length === 0 ? (
        <EmptyState
          title="No favorite logos saved"
          description="Click the heart icon on any logo card to save it here for quick comparison."
          actionLabel="Explore Catalog"
          onAction={() => navigate('/explore')}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {favProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
};

const BuyerOrdersView: React.FC<{ selectedOrderId?: string }> = ({ selectedOrderId }) => {
  const { currentUser, orders, navigate } = useStore();
  const myOrders = orders.filter((o) => o.userId === currentUser?.id);
  const selectedOrder = selectedOrderId
    ? myOrders.find((o) => o.id === selectedOrderId) || myOrders[0]
    : myOrders[0];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#171717] dark:text-[#F5F5F4]">
          Order History & Receipts
        </h1>
        <p className="mt-1 text-sm text-[#737373]">
          Inspect payment status, PayPal transaction references, and itemized totals.
        </p>
      </div>

      {myOrders.length === 0 ? (
        <EmptyState
          title="No orders placed"
          description="Completed logo acquisitions will appear with full transaction receipts."
          actionLabel="Browse Logos"
          onAction={() => navigate('/explore')}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 space-y-2.5">
            {myOrders.map((ord) => (
              <button
                key={ord.id}
                type="button"
                onClick={() => navigate(`/dashboard/orders/${ord.id}`)}
                className={cn(
                  'w-full text-left p-4 rounded-xl border transition-colors cursor-pointer',
                  selectedOrder?.id === ord.id
                    ? 'border-[#171717] dark:border-[#F5F5F4] bg-[#F8F8F7] dark:bg-[#1E1E1C]'
                    : 'border-[#E5E5E5] dark:border-[#262624] bg-[#FFFFFF] dark:bg-[#171716]'
                )}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono-tabular text-sm font-semibold text-[#171717] dark:text-[#F5F5F4]">
                    {ord.orderNumber}
                  </span>
                  <span className="font-semibold text-sm tabular-nums text-[#171717] dark:text-[#F5F5F4]">
                    {formatCurrency(ord.total)}
                  </span>
                </div>
                <div className="mt-1 flex items-center justify-between text-xs text-[#737373]">
                  <span>{formatDate(ord.createdAt)}</span>
                  <StatusLabel tone={ord.paymentStatus === 'paid' ? 'success' : 'error'}>
                    {ord.paymentStatus.toUpperCase()}
                  </StatusLabel>
                </div>
              </button>
            ))}
          </div>

          {selectedOrder && (
            <div className="lg:col-span-7 rounded-xl border border-[#E5E5E5] dark:border-[#262624] bg-[#FFFFFF] dark:bg-[#171716] p-6 space-y-5">
              <div className="flex items-start justify-between border-b border-[#E5E5E5] dark:border-[#262624] pb-4">
                <div>
                  <h2 className="font-display text-lg font-semibold text-[#171717] dark:text-[#F5F5F4]">
                    Order {selectedOrder.orderNumber}
                  </h2>
                  <p className="text-xs text-[#737373] mt-0.5">
                    PayPal Ref: <span className="font-mono-tabular">{selectedOrder.paypalTransactionId}</span>
                  </p>
                </div>
                <StatusLabel tone={selectedOrder.paymentStatus === 'paid' ? 'success' : 'error'}>
                  {selectedOrder.paymentStatus === 'paid' ? 'Paid via PayPal' : selectedOrder.paymentStatus}
                </StatusLabel>
              </div>

              <div className="divide-y divide-[#E5E5E5] dark:divide-[#262624]">
                {selectedOrder.items.map((item) => (
                  <div key={item.productId} className="py-3 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-[#171717] dark:text-[#F5F5F4]">
                        {item.productTitle}
                      </p>
                      <p className="text-xs text-[#737373]">
                        {item.licenseType === 'exclusive' ? 'Exclusive' : 'Non-Exclusive'} License
                      </p>
                    </div>
                    <span className="text-sm font-semibold tabular-nums text-[#171717] dark:text-[#F5F5F4]">
                      {formatCurrency(item.unitPrice)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-[#E5E5E5] dark:border-[#262624] flex justify-between items-baseline">
                <span className="text-sm font-semibold text-[#171717] dark:text-[#F5F5F4]">
                  Total Paid (USD)
                </span>
                <span className="font-display text-xl font-bold tabular-nums text-[#171717] dark:text-[#F5F5F4]">
                  {formatCurrency(selectedOrder.total)}
                </span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const BuyerMessagesView: React.FC = () => {
  const {
    currentUser,
    conversations,
    sendMessage,
    markConversationRead,
    startConversation,
  } = useStore();

  const myConvs = useMemo(
    () => conversations.filter((c) => c.buyerId === currentUser?.id),
    [conversations, currentUser]
  );

  const [selectedId, setSelectedId] = useState<string>(myConvs[0]?.id || '');
  const [replyText, setReplyText] = useState('');
  const [newSubject, setNewSubject] = useState('');
  const [newBody, setNewBody] = useState('');
  const [composingNew, setComposingNew] = useState(false);

  const activeConv = myConvs.find((c) => c.id === selectedId) || myConvs[0];

  const handleSelect = (id: string) => {
    setSelectedId(id);
    setComposingNew(false);
    markConversationRead(id, 'buyer');
  };

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeConv || !replyText.trim()) return;
    sendMessage(activeConv.id, replyText, 'buyer');
    setReplyText('');
  };

  const handleCreateConv = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubject.trim() || !newBody.trim()) return;
    const id = startConversation(newSubject, newBody);
    setSelectedId(id);
    setNewSubject('');
    setNewBody('');
    setComposingNew(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#171717] dark:text-[#F5F5F4]">
            Studio Messages
          </h1>
          <p className="mt-1 text-sm text-[#737373]">
            Direct conversations with LogoStore owner Julian Vance.
          </p>
        </div>
        <Button variant="primary" size="sm" onClick={() => setComposingNew(true)}>
          New Inquiry
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 rounded-xl border border-[#E5E5E5] dark:border-[#262624] bg-[#FFFFFF] dark:bg-[#171716] overflow-hidden min-h-[440px]">
        <div className="md:col-span-4 border-b md:border-b-0 md:border-r border-[#E5E5E5] dark:border-[#262624] divide-y divide-[#E5E5E5] dark:divide-[#262624]">
          {myConvs.length === 0 ? (
            <p className="p-5 text-xs text-[#737373]">No conversations yet.</p>
          ) : (
            myConvs.map((conv) => (
              <button
                key={conv.id}
                type="button"
                onClick={() => handleSelect(conv.id)}
                className={cn(
                  'w-full text-left p-4 transition-colors cursor-pointer',
                  activeConv?.id === conv.id && !composingNew
                    ? 'bg-[#F8F8F7] dark:bg-[#1E1E1C]'
                    : 'hover:bg-[#F8F8F7]/60 dark:hover:bg-[#1E1E1C]/60'
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#171717] dark:text-[#F5F5F4] truncate">
                    {conv.subject}
                  </span>
                  {conv.unreadForBuyer > 0 && (
                    <span className="text-[11px] font-semibold text-[#FA6D45] tabular-nums shrink-0">
                      {conv.unreadForBuyer} new
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs text-[#737373] truncate">
                  {conv.messages[conv.messages.length - 1]?.body}
                </p>
              </button>
            ))
          )}
        </div>

        <div className="md:col-span-8 flex flex-col">
          {composingNew ? (
            <form onSubmit={handleCreateConv} className="p-6 space-y-4">
              <h2 className="font-display text-base font-semibold text-[#171717] dark:text-[#F5F5F4]">
                Start Conversation with Studio
              </h2>
              <div>
                <Label htmlFor="new-msg-subject">Subject</Label>
                <Input
                  id="new-msg-subject"
                  required
                  value={newSubject}
                  onChange={(e) => setNewSubject(e.target.value)}
                  placeholder="Wordmark adjustment or licensing question"
                />
              </div>
              <div>
                <Label htmlFor="new-msg-body">Message</Label>
                <Input
                  id="new-msg-body"
                  required
                  value={newBody}
                  onChange={(e) => setNewBody(e.target.value)}
                  placeholder="Write your message..."
                />
              </div>
              <div className="flex gap-2">
                <Button type="submit" variant="primary" size="sm">
                  Send
                </Button>
                <Button variant="ghost" size="sm" onClick={() => setComposingNew(false)}>
                  Cancel
                </Button>
              </div>
            </form>
          ) : activeConv ? (
            <>
              <div className="px-5 py-3.5 border-b border-[#E5E5E5] dark:border-[#262624]">
                <p className="text-sm font-semibold text-[#171717] dark:text-[#F5F5F4]">
                  {activeConv.subject}
                </p>
                {activeConv.productTitle && (
                  <p className="text-xs text-[#737373]">Regarding: {activeConv.productTitle}</p>
                )}
              </div>
              <div className="flex-1 p-5 space-y-4 overflow-y-auto max-h-[320px]">
                {activeConv.messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={cn(
                      'p-3.5 rounded-xl max-w-[85%] text-sm',
                      msg.senderRole === 'buyer'
                        ? 'ml-auto bg-[#171717] text-white dark:bg-[#F5F5F4] dark:text-[#171717]'
                        : 'bg-[#F8F8F7] dark:bg-[#1E1E1C] text-[#171717] dark:text-[#F5F5F4] border border-[#E5E5E5] dark:border-[#262624]'
                    )}
                  >
                    <p className="text-[11px] opacity-70 mb-1">{msg.senderName}</p>
                    <p className="leading-relaxed">{msg.body}</p>
                  </div>
                ))}
              </div>
              <form
                onSubmit={handleSendReply}
                className="p-4 border-t border-[#E5E5E5] dark:border-[#262624] flex gap-2"
              >
                <Input
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Write a reply..."
                  aria-label="Reply message"
                />
                <Button type="submit" variant="primary" size="md">
                  <Send className="w-3.5 h-3.5" />
                  Send
                </Button>
              </form>
            </>
          ) : (
            <div className="p-8 text-center text-sm text-[#737373] m-auto">
              Select a conversation or start a new studio inquiry.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const BuyerSettingsView: React.FC = () => {
  const { currentUser, updateProfile, notify } = useStore();
  const [name, setName] = useState(currentUser?.name || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [company, setCompany] = useState(currentUser?.company || '');
  const [location, setLocation] = useState(currentUser?.location || '');
  const [newPassword, setNewPassword] = useState('');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({ name, email, company, location });
  };

  const handlePasswordUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      notify('Password too short', 'Minimum 6 characters required.', 'error');
      return;
    }
    setNewPassword('');
    notify('Password updated', 'Account security settings updated.', 'success');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#171717] dark:text-[#F5F5F4]">
          Account Settings
        </h1>
        <p className="mt-1 text-sm text-[#737373]">
          Manage your profile, billing entity, and password preferences.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="rounded-xl border border-[#E5E5E5] dark:border-[#262624] bg-[#FFFFFF] dark:bg-[#171716] p-6 space-y-4"
      >
        <h2 className="font-display text-base font-semibold text-[#171717] dark:text-[#F5F5F4]">
          Profile Information
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="acc-name">Full Name</Label>
            <Input id="acc-name" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="acc-email">Email</Label>
            <Input
              id="acc-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="acc-company">Company</Label>
            <Input
              id="acc-company"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="acc-location">Location</Label>
            <Input
              id="acc-location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
          </div>
        </div>
        <Button type="submit" variant="primary" size="sm">
          Save Profile
        </Button>
      </form>

      <form
        onSubmit={handlePasswordUpdate}
        className="rounded-xl border border-[#E5E5E5] dark:border-[#262624] bg-[#FFFFFF] dark:bg-[#171716] p-6 space-y-4"
      >
        <h2 className="font-display text-base font-semibold text-[#171717] dark:text-[#F5F5F4]">
          Change Password
        </h2>
        <div className="max-w-sm">
          <Label htmlFor="acc-pass">New Password</Label>
          <Input
            id="acc-pass"
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Minimum 6 characters"
          />
        </div>
        <Button type="submit" variant="outline" size="sm">
          Update Password
        </Button>
      </form>
    </div>
  );
};
