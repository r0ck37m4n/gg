import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Download,
  FileCheck2,
  Lock,
  Trash2,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { LogoArtwork } from '../../components/LogoArtwork';
import { Breadcrumbs, Button, Input, Label, Select } from '../../components/ui/Primitives';
import { EmptyState } from '../../components/ui/Feedback';
import { getLicensePrice } from '../../lib/marketplace';
import { formatCurrency } from '../../lib/utils';
import type { LicenseType } from '../../types/marketplace';

export const CartPage: React.FC = () => {
  const {
    cart,
    products,
    cartTotals,
    updateCartLicense,
    removeFromCart,
    navigate,
    theme,
  } = useStore();

  return (
    <div className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Breadcrumbs
        items={[
          { label: 'Home', onClick: () => navigate('/') },
          { label: 'Shopping Cart' },
        ]}
      />

      <h1 className="mt-5 font-display text-3xl font-bold text-[#171717] dark:text-[#F5F5F4]">
        Shopping Cart
      </h1>

      {cart.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            title="Your cart is empty"
            description="Browse LogoStore to select an original mark and choose an Exclusive or Non-Exclusive license."
            actionLabel="Explore Logos"
            onAction={() => navigate('/explore')}
          />
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 divide-y divide-[#E5E5E5] dark:divide-[#262624] rounded-xl border border-[#E5E5E5] dark:border-[#262624] bg-[#FFFFFF] dark:bg-[#171716]">
            {cart.map((item) => {
              const product = products.find((p) => p.id === item.productId);
              if (!product) return null;
              const price = getLicensePrice(product, item.licenseType);

              return (
                <div
                  key={item.productId}
                  className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center gap-5"
                >
                  <button
                    type="button"
                    onClick={() => navigate(`/logos/${product.slug}`)}
                    className="w-28 h-20 rounded-lg bg-[#F8F8F7] dark:bg-[#1E1E1C] border border-[#E5E5E5] dark:border-[#262624] flex items-center justify-center p-3 shrink-0 cursor-pointer"
                  >
                    <LogoArtwork svgId={product.svgId} surface={theme} className="w-full h-full" />
                  </button>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h2 className="font-display text-base font-semibold text-[#171717] dark:text-[#F5F5F4]">
                          {product.title}
                        </h2>
                        <p className="text-xs text-[#737373]">
                          {product.style} · {product.categoryName}
                        </p>
                      </div>
                      <span className="font-display text-base font-bold text-[#171717] dark:text-[#F5F5F4] tabular-nums">
                        {formatCurrency(price)}
                      </span>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                      <div className="w-56">
                        <Select
                          aria-label={`License type for ${product.title}`}
                          value={item.licenseType}
                          onChange={(e) =>
                            updateCartLicense(product.id, e.target.value as LicenseType)
                          }
                          className="h-9 text-xs"
                        >
                          <option value="exclusive" disabled={!product.exclusiveAvailable}>
                            Exclusive License ({formatCurrency(product.exclusivePrice)})
                          </option>
                          <option value="non-exclusive" disabled={!product.nonExclusiveAvailable}>
                            Non-Exclusive License ({formatCurrency(product.nonExclusivePrice)})
                          </option>
                        </Select>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeFromCart(product.id)}
                        aria-label={`Remove ${product.title} from cart`}
                        className="inline-flex items-center gap-1.5 text-xs text-[#737373] hover:text-[#DC2626] transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="lg:col-span-4 rounded-xl border border-[#E5E5E5] dark:border-[#262624] bg-[#FFFFFF] dark:bg-[#171716] p-6">
            <h2 className="font-display text-lg font-semibold text-[#171717] dark:text-[#F5F5F4]">
              Order Summary
            </h2>
            <dl className="mt-5 space-y-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-[#737373]">Items ({cartTotals.lineCount})</dt>
                <dd className="font-medium text-[#171717] dark:text-[#F5F5F4] tabular-nums">
                  {formatCurrency(cartTotals.subtotal)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#737373]">Digital Delivery Fee</dt>
                <dd className="font-medium text-[#16A34A] tabular-nums">$0</dd>
              </div>
              <div className="pt-3 border-t border-[#E5E5E5] dark:border-[#262624] flex justify-between items-baseline">
                <dt className="font-semibold text-[#171717] dark:text-[#F5F5F4]">Total (USD)</dt>
                <dd className="font-display text-2xl font-bold text-[#171717] dark:text-[#F5F5F4] tabular-nums">
                  {formatCurrency(cartTotals.total)}
                </dd>
              </div>
            </dl>

            <Button
              variant="accent"
              size="lg"
              className="w-full mt-6"
              onClick={() => navigate('/checkout')}
              data-testid="proceed-to-checkout"
            >
              Proceed to Checkout
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export const CheckoutPage: React.FC = () => {
  const {
    cart,
    products,
    cartTotals,
    currentUser,
    completeCheckout,
    navigate,
  } = useStore();

  const [customerName, setCustomerName] = useState(currentUser?.name || '');
  const [customerEmail, setCustomerEmail] = useState(currentUser?.email || '');
  const [companyName, setCompanyName] = useState(currentUser?.company || '');
  const [billingCountry, setBillingCountry] = useState('United States');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [simulateFailure, setSimulateFailure] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (cart.length === 0) {
    return (
      <div className="max-w-[960px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <EmptyState
          title="No items in checkout"
          description="Add a logo design to your cart before proceeding to billing and PayPal checkout."
          actionLabel="Explore Catalog"
          onAction={() => navigate('/explore')}
        />
      </div>
    );
  }

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !customerEmail.trim()) {
      setError('Full name and billing email address are required.');
      return;
    }
    if (!acceptedTerms) {
      setError('Please confirm that you accept the LogoStore licensing terms.');
      return;
    }

    setError('');
    setSubmitting(true);
    const res = await completeCheckout({
      customerName: customerName.trim(),
      customerEmail: customerEmail.trim(),
      companyName: companyName.trim() || undefined,
      billingCountry,
      simulateFailure,
    });
    setSubmitting(false);

    if (res.ok) {
      navigate('/checkout/success');
    } else {
      navigate('/checkout/failed');
    }
  };

  return (
    <div className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Breadcrumbs
        items={[
          { label: 'Cart', onClick: () => navigate('/cart') },
          { label: 'Checkout' },
        ]}
      />

      <h1 className="mt-5 font-display text-3xl font-bold text-[#171717] dark:text-[#F5F5F4]">
        Checkout
      </h1>

      <form onSubmit={handlePlaceOrder} className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-6">
          {/* Billing Information */}
          <div className="p-6 rounded-xl border border-[#E5E5E5] dark:border-[#262624] bg-[#FFFFFF] dark:bg-[#171716] space-y-4">
            <h2 className="font-display text-lg font-semibold text-[#171717] dark:text-[#F5F5F4]">
              Licensee & Billing Details
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="billing-name">Full Name *</Label>
                <Input
                  id="billing-name"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Clara Lindqvist"
                />
              </div>
              <div>
                <Label htmlFor="billing-email">Receipt & License Email *</Label>
                <Input
                  id="billing-email"
                  type="email"
                  required
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="clara@nordiccraft.co"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="billing-company">Company / Legal Entity (Optional)</Label>
                <Input
                  id="billing-company"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="Nordic Craft Studio AB"
                />
              </div>
              <div>
                <Label htmlFor="billing-country">Country</Label>
                <Select
                  id="billing-country"
                  value={billingCountry}
                  onChange={(e) => setBillingCountry(e.target.value)}
                >
                  <option value="United States">United States</option>
                  <option value="United Kingdom">United Kingdom</option>
                  <option value="Sweden">Sweden</option>
                  <option value="Switzerland">Switzerland</option>
                  <option value="Germany">Germany</option>
                  <option value="Canada">Canada</option>
                  <option value="Australia">Australia</option>
                </Select>
              </div>
            </div>
          </div>

          {/* PayPal Checkout Integration Boundary */}
          <div className="p-6 rounded-xl border border-[#E5E5E5] dark:border-[#262624] bg-[#FFFFFF] dark:bg-[#171716]">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-lg font-semibold text-[#171717] dark:text-[#F5F5F4]">
                PayPal Checkout
              </h2>
              <span className="inline-flex items-center gap-1.5 text-xs text-[#737373]">
                <Lock className="w-3.5 h-3.5" />
                Orders v2 Prototype Flow
              </span>
            </div>
            <p className="mt-2 text-sm text-[#737373] dark:text-[#A3A3A3]">
              In production, PayPal Express Checkout creates and captures the transaction via server webhook before unlocking Cloudflare R2 downloads.
            </p>

            <label className="mt-4 flex items-center gap-2.5 text-xs text-[#737373] cursor-pointer">
              <input
                type="checkbox"
                checked={simulateFailure}
                onChange={(e) => setSimulateFailure(e.target.checked)}
                className="rounded border-[#E5E5E5]"
              />
              Simulate declined PayPal authorization (to preview Payment Failed state)
            </label>
          </div>

          {/* Terms Agreement */}
          <div className="p-5 rounded-xl border border-[#E5E5E5] dark:border-[#262624] bg-[#F8F8F7] dark:bg-[#141413]">
            <label className="flex items-start gap-3 text-sm text-[#171717] dark:text-[#F5F5F4] cursor-pointer">
              <input
                type="checkbox"
                checked={acceptedTerms}
                onChange={(e) => setAcceptedTerms(e.target.checked)}
                data-testid="accept-terms-checkbox"
                className="mt-1 rounded border-[#E5E5E5]"
              />
              <span className="leading-relaxed">
                I accept the LogoStore Commercial License Terms. I understand that exclusive purchases remove the logo from future sale immediately, and that trademark registration remains a separate legal filing.
              </span>
            </label>
            {error && <p className="mt-3 text-xs font-medium text-[#DC2626]">{error}</p>}
          </div>
        </div>

        {/* Summary */}
        <div className="lg:col-span-5 rounded-xl border border-[#E5E5E5] dark:border-[#262624] bg-[#FFFFFF] dark:bg-[#171716] p-6">
          <h2 className="font-display text-lg font-semibold text-[#171717] dark:text-[#F5F5F4]">
            Order Summary
          </h2>

          <div className="mt-4 divide-y divide-[#E5E5E5] dark:divide-[#262624]">
            {cart.map((item) => {
              const p = products.find((prod) => prod.id === item.productId);
              if (!p) return null;
              return (
                <div key={item.productId} className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-[#171717] dark:text-[#F5F5F4]">
                      {p.title}
                    </p>
                    <p className="text-xs text-[#737373]">
                      {item.licenseType === 'exclusive' ? 'Exclusive License' : 'Non-Exclusive License'}
                    </p>
                  </div>
                  <span className="text-sm font-semibold text-[#171717] dark:text-[#F5F5F4] tabular-nums">
                    {formatCurrency(getLicensePrice(p, item.licenseType))}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="mt-4 pt-4 border-t border-[#E5E5E5] dark:border-[#262624] flex items-baseline justify-between">
            <span className="text-sm font-semibold text-[#171717] dark:text-[#F5F5F4]">
              Total Due (USD)
            </span>
            <span className="font-display text-2xl font-bold text-[#171717] dark:text-[#F5F5F4] tabular-nums">
              {formatCurrency(cartTotals.total)}
            </span>
          </div>

          <Button
            type="submit"
            variant="accent"
            size="lg"
            className="w-full mt-6"
            disabled={submitting}
            data-testid="complete-paypal-order"
          >
            {submitting ? 'Authorizing PayPal...' : `Pay ${formatCurrency(cartTotals.total)} with PayPal`}
          </Button>
        </div>
      </form>
    </div>
  );
};

export const PaymentSuccessPage: React.FC = () => {
  const { lastOrder, licenses, downloadLogoAsset, downloadLicenseCertificate, navigate } = useStore();

  if (!lastOrder) {
    return (
      <div className="max-w-[800px] mx-auto px-4 py-16">
        <EmptyState
          title="No recent completed order"
          description="Visit your Buyer Dashboard to access previous purchases and license certificates."
          actionLabel="Go to My Purchases"
          onAction={() => navigate('/dashboard/purchases')}
        />
      </div>
    );
  }

  return (
    <div className="max-w-[840px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <div className="rounded-xl border border-[#E5E5E5] dark:border-[#262624] bg-[#FFFFFF] dark:bg-[#171716] p-8">
        <div className="flex items-center gap-3 text-[#16A34A]">
          <CheckCircle2 className="w-6 h-6" />
          <span className="text-sm font-semibold">Payment Confirmed</span>
        </div>

        <h1 className="mt-3 font-display text-3xl font-bold text-[#171717] dark:text-[#F5F5F4]">
          Thank you, {lastOrder.customerName}
        </h1>
        <p className="mt-2 text-sm text-[#737373] dark:text-[#A3A3A3]">
          Order <span className="font-mono-tabular font-semibold text-[#171717] dark:text-[#F5F5F4]">{lastOrder.orderNumber}</span> has been verified ({lastOrder.paypalTransactionId}). Your vector files and license certificates are ready below.
        </p>

        <div className="mt-8 divide-y divide-[#E5E5E5] dark:divide-[#262624] border-y border-[#E5E5E5] dark:border-[#262624]">
          {lastOrder.items.map((item) => {
            const lic = licenses.find((l) => l.id === item.licenseId);
            return (
              <div key={item.productId} className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="font-display text-base font-semibold text-[#171717] dark:text-[#F5F5F4]">
                    {item.productTitle}
                  </p>
                  <p className="text-xs text-[#737373]">
                    {item.licenseType === 'exclusive' ? 'Exclusive License' : 'Non-Exclusive License'} ·{' '}
                    <span className="font-mono-tabular">{lic?.licenseNumber}</span>
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    size="sm"
                    variant="primary"
                    onClick={() => downloadLogoAsset(item.svgId, item.productSlug, 'SVG', lic?.licenseNumber)}
                  >
                    <Download className="w-3.5 h-3.5" />
                    Download SVG
                  </Button>
                  {lic && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => downloadLicenseCertificate(lic)}
                    >
                      <FileCheck2 className="w-3.5 h-3.5" />
                      License Certificate
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <span className="text-sm text-[#737373]">
            Total Paid:{' '}
            <strong className="text-[#171717] dark:text-[#F5F5F4] tabular-nums">
              {formatCurrency(lastOrder.total)} USD
            </strong>
          </span>
          <div className="flex gap-3">
            <Button variant="outline" onClick={() => navigate('/dashboard/purchases')}>
              Open My Purchases
            </Button>
            <Button variant="ghost" onClick={() => navigate('/explore')}>
              Continue Browsing
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export const PaymentFailedPage: React.FC = () => {
  const { navigate } = useStore();

  return (
    <div className="max-w-[640px] mx-auto px-4 py-16">
      <div className="rounded-xl border border-[#DC2626]/30 bg-[#FFFFFF] dark:bg-[#171716] p-8 text-center">
        <AlertTriangle className="w-8 h-8 text-[#DC2626] mx-auto" />
        <h1 className="mt-4 font-display text-2xl font-bold text-[#171717] dark:text-[#F5F5F4]">
          Payment Authorization Failed
        </h1>
        <p className="mt-2 text-sm text-[#737373] dark:text-[#A3A3A3] leading-relaxed">
          PayPal could not capture your payment authorization. Your cart items have been preserved and no license was issued.
        </p>
        <div className="mt-7 flex justify-center gap-3">
          <Button variant="accent" onClick={() => navigate('/checkout')}>
            Retry Payment
          </Button>
          <Button variant="outline" onClick={() => navigate('/cart')}>
            Return to Cart
          </Button>
        </div>
      </div>
    </div>
  );
};
