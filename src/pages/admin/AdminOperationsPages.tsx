import React, { useMemo, useState } from 'react';
import { Search, Send } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import {
  Button,
  Dialog,
  Input,
  Label,
  Select,
  StatusLabel,
  Textarea,
} from '../../components/ui/Primitives';
import { cn, formatCurrency, formatDate } from '../../lib/utils';
import type { LicenseVerificationStatus, Order, User } from '../../types/marketplace';

export const AdminOrdersView: React.FC = () => {
  const { orders, refundOrder } = useStore();
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== 'all' && o.paymentStatus !== statusFilter) return false;
      if (
        q &&
        !`${o.orderNumber} ${o.customerName} ${o.customerEmail}`.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [orders, query, statusFilter]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#171717] dark:text-[#F5F5F4]">
          Order Management
        </h1>
        <p className="mt-1 text-sm text-[#737373]">
          Inspect customer transactions, PayPal statuses, and process refunds.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
        <div className="sm:col-span-8 relative">
          <Search className="w-4 h-4 text-[#737373] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search order ID, customer name, or email..."
            className="pl-10"
          />
        </div>
        <div className="sm:col-span-4">
          <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="all">All Payment Statuses</option>
            <option value="paid">Paid</option>
            <option value="pending">Pending</option>
            <option value="refunded">Refunded</option>
            <option value="failed">Failed</option>
          </Select>
        </div>
      </div>

      <div className="rounded-xl border border-[#E5E5E5] dark:border-[#262624] bg-[#FFFFFF] dark:bg-[#171716] overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#E5E5E5] dark:border-[#262624] text-xs text-[#737373]">
              <th className="py-3.5 px-4 font-medium">Order ID</th>
              <th className="py-3.5 px-4 font-medium">Customer</th>
              <th className="py-3.5 px-4 font-medium">Products</th>
              <th className="py-3.5 px-4 font-medium">Status</th>
              <th className="py-3.5 px-4 font-medium text-right">Total</th>
              <th className="py-3.5 px-4 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E5E5] dark:divide-[#262624] text-sm">
            {filtered.map((ord) => (
              <tr key={ord.id}>
                <td className="py-3.5 px-4 font-mono-tabular text-xs font-semibold">
                  {ord.orderNumber}
                </td>
                <td className="py-3.5 px-4">
                  <p className="font-medium text-[#171717] dark:text-[#F5F5F4]">{ord.customerName}</p>
                  <p className="text-xs text-[#737373]">{ord.customerEmail}</p>
                </td>
                <td className="py-3.5 px-4 text-xs text-[#737373]">
                  {ord.items.map((i) => i.productTitle).join(', ')}
                </td>
                <td className="py-3.5 px-4">
                  <StatusLabel tone={ord.paymentStatus === 'paid' ? 'success' : 'error'}>
                    {ord.paymentStatus}
                  </StatusLabel>
                </td>
                <td className="py-3.5 px-4 text-right font-mono-tabular font-semibold">
                  {formatCurrency(ord.total)}
                </td>
                <td className="py-3.5 px-4 text-right">
                  <div className="inline-flex gap-2">
                    <Button size="sm" variant="outline" onClick={() => setSelectedOrder(ord)}>
                      Details
                    </Button>
                    {ord.paymentStatus === 'paid' && (
                      <Button size="sm" variant="ghost" onClick={() => refundOrder(ord.id)}>
                        Refund
                      </Button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Dialog
        open={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
        title={`Order ${selectedOrder?.orderNumber || ''}`}
        description={selectedOrder ? `PayPal Transaction: ${selectedOrder.paypalTransactionId}` : ''}
      >
        {selectedOrder && (
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <p className="text-[#737373]">Customer</p>
                <p className="font-medium">{selectedOrder.customerName}</p>
              </div>
              <div>
                <p className="text-[#737373]">Date</p>
                <p className="font-medium">{formatDate(selectedOrder.createdAt)}</p>
              </div>
            </div>
            <div className="border-t border-[#E5E5E5] dark:border-[#262624] pt-3 space-y-2">
              {selectedOrder.items.map((item) => (
                <div key={item.productId} className="flex justify-between">
                  <span>
                    {item.productTitle} ({item.licenseType})
                  </span>
                  <span className="font-mono-tabular">{formatCurrency(item.unitPrice)}</span>
                </div>
              ))}
            </div>
            <div className="border-t border-[#E5E5E5] dark:border-[#262624] pt-3 flex justify-between font-semibold">
              <span>Total</span>
              <span className="font-mono-tabular">{formatCurrency(selectedOrder.total)}</span>
            </div>
          </div>
        )}
      </Dialog>
    </div>
  );
};

export const AdminCustomersView: React.FC = () => {
  const { users, orders } = useStore();
  const buyers = users.filter((u) => u.role === 'buyer');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#171717] dark:text-[#F5F5F4]">
          Customer Management
        </h1>
        <p className="mt-1 text-sm text-[#737373]">
          Registered buyer profiles and cumulative licensing spend.
        </p>
      </div>

      <div className="rounded-xl border border-[#E5E5E5] dark:border-[#262624] bg-[#FFFFFF] dark:bg-[#171716] overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#E5E5E5] dark:border-[#262624] text-xs text-[#737373]">
              <th className="py-3.5 px-4 font-medium">Customer</th>
              <th className="py-3.5 px-4 font-medium">Company</th>
              <th className="py-3.5 px-4 font-medium">Orders</th>
              <th className="py-3.5 px-4 font-medium text-right">Total Spend</th>
              <th className="py-3.5 px-4 font-medium text-right">Profile</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E5E5] dark:divide-[#262624] text-sm">
            {buyers.map((buyer) => {
              const userOrders = orders.filter((o) => o.userId === buyer.id);
              const spend = userOrders.reduce((s, o) => s + o.total, 0);
              return (
                <tr key={buyer.id}>
                  <td className="py-3.5 px-4">
                    <p className="font-medium text-[#171717] dark:text-[#F5F5F4]">{buyer.name}</p>
                    <p className="text-xs text-[#737373]">{buyer.email}</p>
                  </td>
                  <td className="py-3.5 px-4 text-xs text-[#737373]">{buyer.company || '—'}</td>
                  <td className="py-3.5 px-4 font-mono-tabular text-xs">{userOrders.length}</td>
                  <td className="py-3.5 px-4 text-right font-mono-tabular font-semibold">
                    {formatCurrency(spend)}
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <Button size="sm" variant="outline" onClick={() => setSelectedUser(buyer)}>
                      View History
                    </Button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <Dialog
        open={Boolean(selectedUser)}
        onClose={() => setSelectedUser(null)}
        title={selectedUser?.name || ''}
        description={selectedUser?.email}
      >
        {selectedUser && (
          <div className="space-y-3 text-sm">
            <p className="text-xs text-[#737373]">
              Company: {selectedUser.company || 'Individual'} · Location: {selectedUser.location || 'Not specified'}
            </p>
            <div className="border-t border-[#E5E5E5] dark:border-[#262624] pt-3 space-y-2">
              {orders
                .filter((o) => o.userId === selectedUser.id)
                .map((o) => (
                  <div key={o.id} className="flex justify-between text-xs">
                    <span className="font-mono-tabular">{o.orderNumber}</span>
                    <span>{o.items.map((i) => i.productTitle).join(', ')}</span>
                    <span className="font-mono-tabular font-semibold">{formatCurrency(o.total)}</span>
                  </div>
                ))}
            </div>
          </div>
        )}
      </Dialog>
    </div>
  );
};

export const AdminLicensesView: React.FC = () => {
  const { licenses, updateLicenseStatus } = useStore();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#171717] dark:text-[#F5F5F4]">
          License Registry
        </h1>
        <p className="mt-1 text-sm text-[#737373]">
          Verify issued license IDs and manage ownership verification statuses.
        </p>
      </div>

      <div className="rounded-xl border border-[#E5E5E5] dark:border-[#262624] bg-[#FFFFFF] dark:bg-[#171716] overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#E5E5E5] dark:border-[#262624] text-xs text-[#737373]">
              <th className="py-3.5 px-4 font-medium">License ID</th>
              <th className="py-3.5 px-4 font-medium">Logo</th>
              <th className="py-3.5 px-4 font-medium">Licensee</th>
              <th className="py-3.5 px-4 font-medium">Tier</th>
              <th className="py-3.5 px-4 font-medium text-right">Verification</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E5E5] dark:divide-[#262624] text-sm">
            {licenses.map((lic) => (
              <tr key={lic.id}>
                <td className="py-3.5 px-4 font-mono-tabular text-xs font-semibold">
                  {lic.licenseNumber}
                </td>
                <td className="py-3.5 px-4 font-medium">{lic.productTitle}</td>
                <td className="py-3.5 px-4">
                  <p className="text-xs font-medium">{lic.holderName}</p>
                  <p className="text-[11px] text-[#737373]">{lic.holderEmail}</p>
                </td>
                <td className="py-3.5 px-4 text-xs">
                  {lic.licenseType === 'exclusive' ? 'Exclusive' : 'Non-Exclusive'}
                </td>
                <td className="py-3.5 px-4 text-right">
                  <Select
                    aria-label={`Verification status for ${lic.licenseNumber}`}
                    value={lic.verificationStatus}
                    onChange={(e) =>
                      updateLicenseStatus(lic.id, e.target.value as LicenseVerificationStatus)
                    }
                    className="h-8 text-xs w-32 ml-auto"
                  >
                    <option value="verified">Verified</option>
                    <option value="active">Active</option>
                    <option value="revoked">Revoked</option>
                  </Select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const AdminMessagesView: React.FC = () => {
  const { conversations, sendMessage, markConversationRead } = useStore();
  const [selectedId, setSelectedId] = useState(conversations[0]?.id || '');
  const [replyText, setReplyText] = useState('');

  const active = conversations.find((c) => c.id === selectedId) || conversations[0];

  const handleSelect = (id: string) => {
    setSelectedId(id);
    markConversationRead(id, 'admin');
  };

  const handleReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!active || !replyText.trim()) return;
    sendMessage(active.id, replyText, 'admin');
    setReplyText('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#171717] dark:text-[#F5F5F4]">
          Customer Messages & Support
        </h1>
        <p className="mt-1 text-sm text-[#737373]">
          Respond directly to buyer inquiries regarding custom tweaks or exclusive transfers.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 rounded-xl border border-[#E5E5E5] dark:border-[#262624] bg-[#FFFFFF] dark:bg-[#171716] overflow-hidden min-h-[440px]">
        <div className="md:col-span-4 border-b md:border-b-0 md:border-r border-[#E5E5E5] dark:border-[#262624] divide-y divide-[#E5E5E5] dark:divide-[#262624]">
          {conversations.map((conv) => (
            <button
              key={conv.id}
              type="button"
              onClick={() => handleSelect(conv.id)}
              className={cn(
                'w-full text-left p-4 cursor-pointer',
                active?.id === conv.id ? 'bg-[#F8F8F7] dark:bg-[#1E1E1C]' : ''
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#171717] dark:text-[#F5F5F4] truncate">
                  {conv.buyerName}
                </span>
                {conv.unreadForAdmin > 0 && (
                  <span className="text-[11px] font-semibold text-[#FA6D45] tabular-nums">
                    {conv.unreadForAdmin} unread
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs font-medium text-[#737373] truncate">{conv.subject}</p>
            </button>
          ))}
        </div>

        <div className="md:col-span-8 flex flex-col">
          {active ? (
            <>
              <div className="px-5 py-3.5 border-b border-[#E5E5E5] dark:border-[#262624]">
                <p className="text-sm font-semibold text-[#171717] dark:text-[#F5F5F4]">
                  {active.subject}
                </p>
                <p className="text-xs text-[#737373]">
                  {active.buyerName} ({active.buyerEmail})
                </p>
              </div>
              <div className="flex-1 p-5 space-y-3 overflow-y-auto max-h-[320px]">
                {active.messages.map((m) => (
                  <div
                    key={m.id}
                    className={cn(
                      'p-3.5 rounded-xl max-w-[85%] text-sm',
                      m.senderRole === 'admin'
                        ? 'ml-auto bg-[#171717] text-white dark:bg-[#F5F5F4] dark:text-[#171717]'
                        : 'bg-[#F8F8F7] dark:bg-[#1E1E1C] border border-[#E5E5E5] dark:border-[#262624]'
                    )}
                  >
                    <p className="text-[11px] opacity-70 mb-1">{m.senderName}</p>
                    <p>{m.body}</p>
                  </div>
                ))}
              </div>
              <form
                onSubmit={handleReply}
                className="p-4 border-t border-[#E5E5E5] dark:border-[#262624] flex gap-2"
              >
                <Input
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Write reply to customer..."
                  aria-label="Admin reply"
                />
                <Button type="submit" variant="primary">
                  <Send className="w-3.5 h-3.5" />
                  Reply
                </Button>
              </form>
            </>
          ) : (
            <p className="m-auto text-sm text-[#737373]">No conversations available.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export const AdminStoreSettingsView: React.FC = () => {
  const { storeSettings, updateStoreSettings } = useStore();
  const [form, setForm] = useState(storeSettings);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateStoreSettings(form);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#171717] dark:text-[#F5F5F4]">
          Store Settings
        </h1>
        <p className="mt-1 text-sm text-[#737373]">
          Configure studio identity and future Convex, PayPal, Cloudflare R2, and Resend integration targets.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <div className="rounded-xl border border-[#E5E5E5] dark:border-[#262624] bg-[#FFFFFF] dark:bg-[#171716] p-6 space-y-4">
          <h2 className="font-display text-base font-semibold text-[#171717] dark:text-[#F5F5F4]">
            Studio Branding & Contact
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="set-store">Store Name</Label>
              <Input
                id="set-store"
                value={form.storeName}
                onChange={(e) => setForm({ ...form, storeName: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="set-owner">Owner Name</Label>
              <Input
                id="set-owner"
                value={form.ownerName}
                onChange={(e) => setForm({ ...form, ownerName: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="set-email">Support Email</Label>
              <Input
                id="set-email"
                value={form.supportEmail}
                onChange={(e) => setForm({ ...form, supportEmail: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="set-loc">Studio Location</Label>
              <Input
                id="set-loc"
                value={form.studioLocation}
                onChange={(e) => setForm({ ...form, studioLocation: e.target.value })}
              />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-[#E5E5E5] dark:border-[#262624] bg-[#FFFFFF] dark:bg-[#171716] p-6 space-y-4">
          <h2 className="font-display text-base font-semibold text-[#171717] dark:text-[#F5F5F4]">
            Backend Integration Placeholders
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="set-paypal">PayPal Mode</Label>
              <Select
                id="set-paypal"
                value={form.paypalMode}
                onChange={(e) =>
                  setForm({ ...form, paypalMode: e.target.value as 'Sandbox' | 'Live' })
                }
              >
                <option value="Sandbox">Sandbox (Test Mode)</option>
                <option value="Live">Live Production</option>
              </Select>
            </div>
            <div>
              <Label htmlFor="set-r2">Cloudflare R2 Bucket</Label>
              <Input
                id="set-r2"
                value={form.r2BucketName}
                onChange={(e) => setForm({ ...form, r2BucketName: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="set-resend">Resend Sender Domain</Label>
              <Input
                id="set-resend"
                value={form.resendSenderDomain}
                onChange={(e) => setForm({ ...form, resendSenderDomain: e.target.value })}
              />
            </div>
          </div>

          <div>
            <Label htmlFor="set-legal">Legal Entity & Exclusive Licensing Notice</Label>
            <Textarea
              id="set-legal"
              rows={3}
              value={form.exclusiveTransferNotice}
              onChange={(e) => setForm({ ...form, exclusiveTransferNotice: e.target.value })}
            />
          </div>
        </div>

        <Button type="submit" variant="primary">
          Save Store Settings
        </Button>
      </form>
    </div>
  );
};
