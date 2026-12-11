import React, { useMemo, useState } from 'react';
import {
  Check,
  FileCode2,
  Heart,
  MessageSquare,
  ShieldCheck,
  ShoppingBag,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { LogoArtwork } from '../../components/LogoArtwork';
import { ProductCard } from '../../components/ProductCard';
import { Breadcrumbs, Button, Dialog, Input, Label, Textarea } from '../../components/ui/Primitives';
import { EmptyState } from '../../components/ui/Feedback';
import { canPurchaseLicense, getLicensePrice } from '../../lib/marketplace';
import { cn, formatCurrency } from '../../lib/utils';
import type { LicenseType } from '../../types/marketplace';

export const LogoDetailPage: React.FC<{ slug: string }> = ({ slug }) => {
  const {
    products,
    categories,
    favorites,
    toggleFavorite,
    addToCart,
    navigate,
    startConversation,
    theme,
  } = useStore();

  const product = products.find((p) => p.slug === slug);
  const [selectedLicense, setSelectedLicense] = useState<LicenseType>('exclusive');
  const [previewSurface, setPreviewSurface] = useState<'light' | 'dark'>(theme);
  const [showGridOverlay, setShowGridOverlay] = useState(false);
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [inquirySubject, setInquirySubject] = useState('');
  const [inquiryBody, setInquiryBody] = useState('');

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    return products
      .filter((p) => p.id !== product.id && p.status === 'published')
      .sort((a, b) => (a.categoryId === product.categoryId ? -1 : b.salesCount - a.salesCount))
      .slice(0, 3);
  }, [products, product]);

  if (!product) {
    return (
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <EmptyState
          title="Logo mark not found"
          description="This logo design may have been retired or moved. Browse our active studio catalog."
          actionLabel="Back to Explore"
          onAction={() => navigate('/explore')}
        />
      </div>
    );
  }

  const category = categories.find((c) => c.id === product.categoryId);
  const isFavorited = favorites.includes(product.id);
  const isSoldExclusive = product.status === 'sold_exclusive';
  const activePrice = getLicensePrice(product, selectedLicense);
  const canBuy = canPurchaseLicense(product, selectedLicense);

  const handleAddToCart = () => {
    const ok = addToCart(product.id, selectedLicense);
    if (ok) {
      navigate('/cart');
    }
  };

  const handleInquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inquiryBody.trim()) return;
    startConversation(
      inquirySubject.trim() || `Question about ${product.title}`,
      inquiryBody,
      product
    );
    setInquiryOpen(false);
    setInquirySubject('');
    setInquiryBody('');
    navigate('/dashboard/messages');
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Breadcrumbs
        items={[
          { label: 'Home', onClick: () => navigate('/') },
          { label: 'Explore', onClick: () => navigate('/explore') },
          ...(category
            ? [
                {
                  label: category.name,
                  onClick: () => navigate(`/categories/${category.slug}`),
                },
              ]
            : []),
          { label: product.title },
        ]}
      />

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left Column: Large Interactive Logo Preview & Specimen */}
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-xl border border-[#E5E5E5] dark:border-[#262624] overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3 bg-[#FFFFFF] dark:bg-[#171716] border-b border-[#E5E5E5] dark:border-[#262624]">
              <span className="text-xs font-medium text-[#737373] dark:text-[#A3A3A3]">
                Vector Preview · {product.specs.gridRatio}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowGridOverlay((v) => !v)}
                  className={cn(
                    'px-2.5 py-1 text-xs rounded-md border transition-colors cursor-pointer',
                    showGridOverlay
                      ? 'bg-[#171717] text-white border-[#171717] dark:bg-[#F5F5F4] dark:text-[#171717]'
                      : 'border-[#E5E5E5] dark:border-[#2E2E2B] text-[#737373] hover:text-[#171717] dark:hover:text-[#F5F5F4]'
                  )}
                >
                  {showGridOverlay ? 'Hide Grid' : 'Show Grid'}
                </button>
                <div className="inline-flex rounded-md border border-[#E5E5E5] dark:border-[#2E2E2B] overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setPreviewSurface('light')}
                    className={cn(
                      'px-2.5 py-1 text-xs cursor-pointer',
                      previewSurface === 'light'
                        ? 'bg-[#171717] text-white'
                        : 'bg-transparent text-[#737373]'
                    )}
                  >
                    Light
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewSurface('dark')}
                    className={cn(
                      'px-2.5 py-1 text-xs cursor-pointer',
                      previewSurface === 'dark'
                        ? 'bg-[#171717] text-white'
                        : 'bg-transparent text-[#737373]'
                    )}
                  >
                    Dark
                  </button>
                </div>
              </div>
            </div>

            <div
              className={cn(
                'relative aspect-[4/3] flex items-center justify-center p-12 transition-colors duration-200',
                previewSurface === 'dark' ? 'bg-[#141413]' : 'bg-[#F8F8F7]'
              )}
            >
              {showGridOverlay && (
                <div
                  aria-hidden="true"
                  className="absolute inset-0 pointer-events-none opacity-20"
                  style={{
                    backgroundImage:
                      previewSurface === 'dark'
                        ? 'linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)'
                        : 'linear-gradient(to right, #171717 1px, transparent 1px), linear-gradient(to bottom, #171717 1px, transparent 1px)',
                    backgroundSize: '32px 32px',
                  }}
                />
              )}
              <LogoArtwork
                svgId={product.svgId}
                primaryColor={product.primaryColor}
                accentColor={product.accentColor}
                surface={previewSurface}
                className="w-72 h-48 relative z-10"
              />
            </div>
          </div>

          {/* Real-world Application Mockups */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="p-6 rounded-xl border border-[#E5E5E5] dark:border-[#262624] bg-[#FFFFFF] dark:bg-[#171716]">
              <p className="text-xs font-medium text-[#737373] dark:text-[#A3A3A3] mb-4">
                Stationery Lockup Specimen
              </p>
              <div className="p-5 rounded-lg bg-[#F8F8F7] dark:bg-[#1E1E1C] border border-[#E5E5E5] dark:border-[#262624] flex items-center gap-4">
                <LogoArtwork svgId={product.svgId} surface={theme} className="w-16 h-12 shrink-0" />
                <div className="min-w-0">
                  <p className="font-display text-sm font-bold text-[#171717] dark:text-[#F5F5F4] truncate">
                    {product.title}
                  </p>
                  <p className="text-[11px] text-[#737373] truncate">{product.categoryName}</p>
                </div>
              </div>
            </div>

            <div className="p-6 rounded-xl border border-[#E5E5E5] dark:border-[#262624] bg-[#FFFFFF] dark:bg-[#171716]">
              <p className="text-xs font-medium text-[#737373] dark:text-[#A3A3A3] mb-4">
                App Icon & Navigation Scale
              </p>
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-xl bg-[#171717] flex items-center justify-center p-2">
                  <LogoArtwork svgId={product.svgId} surface="dark" className="w-full h-full" />
                </div>
                <div className="w-14 h-14 rounded-xl bg-[#F8F8F7] border border-[#E5E5E5] flex items-center justify-center p-2">
                  <LogoArtwork svgId={product.svgId} surface="light" className="w-full h-full" />
                </div>
                <div className="text-xs text-[#737373]">
                  Legible at {product.specs.minPrintSizeMm}mm print & 16px UI
                </div>
              </div>
            </div>
          </div>

          {/* Specifications & Deliverables */}
          <div className="p-6 rounded-xl border border-[#E5E5E5] dark:border-[#262624] bg-[#FFFFFF] dark:bg-[#171716]">
            <h2 className="font-display text-base font-semibold text-[#171717] dark:text-[#F5F5F4]">
              Technical Specifications & Included Files
            </h2>
            <dl className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="py-2 border-b border-[#E5E5E5] dark:border-[#262624]">
                <dt className="text-xs text-[#737373]">Proportions</dt>
                <dd className="mt-0.5 font-medium text-[#171717] dark:text-[#F5F5F4]">
                  {product.specs.gridRatio}
                </dd>
              </div>
              <div className="py-2 border-b border-[#E5E5E5] dark:border-[#262624]">
                <dt className="text-xs text-[#737373]">Color Profiles</dt>
                <dd className="mt-0.5 font-medium text-[#171717] dark:text-[#F5F5F4]">
                  {product.specs.colorSpace}
                </dd>
              </div>
              <div className="py-2 border-b border-[#E5E5E5] dark:border-[#262624]">
                <dt className="text-xs text-[#737373]">Recommended Pairing</dt>
                <dd className="mt-0.5 font-medium text-[#171717] dark:text-[#F5F5F4]">
                  {product.specs.typographyPairing}
                </dd>
              </div>
              <div className="py-2 border-b border-[#E5E5E5] dark:border-[#262624]">
                <dt className="text-xs text-[#737373]">Deliverable Archive</dt>
                <dd className="mt-0.5 font-medium text-[#171717] dark:text-[#F5F5F4] flex items-center gap-1.5">
                  <FileCode2 className="w-4 h-4 text-[#FA6D45]" />
                  {product.specs.deliverableFormats.join(' · ')}
                </dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Right Column: Contiguous Purchase & License Module */}
        <div className="lg:col-span-5 lg:sticky lg:top-24 rounded-xl border border-[#E5E5E5] dark:border-[#262624] bg-[#FFFFFF] dark:bg-[#171716] p-6 sm:p-7">
          <div className="flex items-center justify-between gap-2 text-xs text-[#737373] dark:text-[#A3A3A3]">
            <span>
              {product.style} · {product.categoryName}
            </span>
            <span
              className={
                isSoldExclusive
                  ? 'font-medium text-[#DC2626]'
                  : 'font-medium text-[#16A34A] dark:text-[#22C55E]'
              }
            >
              {isSoldExclusive ? 'Sold Exclusively' : 'Available'}
            </span>
          </div>

          <h1 className="mt-2 font-display text-3xl font-bold text-[#171717] dark:text-[#F5F5F4]">
            {product.title}
          </h1>
          <p className="mt-3 text-sm text-[#737373] dark:text-[#A3A3A3] leading-relaxed">
            {product.description}
          </p>

          <p className="mt-3 text-xs text-[#737373] dark:text-[#A3A3A3]">
            Tags: {product.tags.join(' · ')}
          </p>

          {/* Licensing Selector */}
          <div className="mt-6 space-y-3" role="radiogroup" aria-label="Select license type">
            <button
              type="button"
              disabled={!product.exclusiveAvailable || isSoldExclusive}
              onClick={() => setSelectedLicense('exclusive')}
              className={cn(
                'w-full text-left p-4 rounded-xl border transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed',
                selectedLicense === 'exclusive' && !isSoldExclusive
                  ? 'border-[#171717] dark:border-[#F5F5F4] bg-[#F8F8F7] dark:bg-[#1E1E1C]'
                  : 'border-[#E5E5E5] dark:border-[#2E2E2B] hover:border-[#737373]'
              )}
            >
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm font-semibold text-[#171717] dark:text-[#F5F5F4]">
                  Exclusive License
                </span>
                <span className="font-display text-base font-bold text-[#171717] dark:text-[#F5F5F4] tabular-nums">
                  {formatCurrency(product.exclusivePrice)}
                </span>
              </div>
              <p className="mt-1 text-xs text-[#737373] dark:text-[#A3A3A3] leading-relaxed">
                One-time buyout. Logo is removed from LogoStore immediately upon purchase with sole commercial ownership documentation.
              </p>
            </button>

            <button
              type="button"
              disabled={!product.nonExclusiveAvailable || isSoldExclusive}
              onClick={() => setSelectedLicense('non-exclusive')}
              className={cn(
                'w-full text-left p-4 rounded-xl border transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed',
                selectedLicense === 'non-exclusive' && !isSoldExclusive
                  ? 'border-[#171717] dark:border-[#F5F5F4] bg-[#F8F8F7] dark:bg-[#1E1E1C]'
                  : 'border-[#E5E5E5] dark:border-[#2E2E2B] hover:border-[#737373]'
              )}
            >
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm font-semibold text-[#171717] dark:text-[#F5F5F4]">
                  Non-Exclusive License
                </span>
                <span className="font-display text-base font-bold text-[#171717] dark:text-[#F5F5F4] tabular-nums">
                  {formatCurrency(product.nonExclusivePrice)}
                </span>
              </div>
              <p className="mt-1 text-xs text-[#737373] dark:text-[#A3A3A3] leading-relaxed">
                Commercial usage rights for digital and print. Other buyers may also license this design independently.
              </p>
            </button>
          </div>

          <div className="mt-6 pt-5 border-t border-[#E5E5E5] dark:border-[#262624]">
            <div className="flex items-baseline justify-between mb-4">
              <span className="text-xs text-[#737373]">Selected Total (USD)</span>
              <span className="font-display text-2xl font-bold text-[#171717] dark:text-[#F5F5F4] tabular-nums">
                {isSoldExclusive ? 'Unavailable' : formatCurrency(activePrice)}
              </span>
            </div>

            <div className="flex gap-2.5">
              <Button
                variant="accent"
                size="lg"
                className="flex-1"
                disabled={!canBuy}
                onClick={handleAddToCart}
                data-testid="detail-add-to-cart"
              >
                <ShoppingBag className="w-4 h-4" />
                {isSoldExclusive ? 'Sold Exclusively' : 'Add to Cart'}
              </Button>
              <Button
                variant="outline"
                size="lg"
                aria-label={isFavorited ? 'Remove from favorites' : 'Save to favorites'}
                onClick={() => toggleFavorite(product.id)}
              >
                <Heart className={cn('w-4 h-4', isFavorited && 'fill-[#FA6D45] text-[#FA6D45]')} />
              </Button>
            </div>

            <div className="mt-4 space-y-2 text-xs text-[#737373] dark:text-[#A3A3A3]">
              <p className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-[#16A34A]" />
                Instant vector archive download (AI, EPS, SVG, PDF)
              </p>
              <p className="flex items-center gap-2">
                <ShieldCheck className="w-3.5 h-3.5 text-[#737373]" />
                Commercial license issued; formal trademark filing is separate.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setInquiryOpen(true)}
              className="mt-5 w-full flex items-center justify-center gap-2 py-2.5 rounded-lg border border-[#E5E5E5] dark:border-[#2E2E2B] text-xs font-medium text-[#171717] dark:text-[#F5F5F4] hover:bg-[#F8F8F7] dark:hover:bg-[#1F1F1D] transition-colors cursor-pointer"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              Ask studio about customization
            </button>
          </div>
        </div>
      </div>

      {/* Related Logos */}
      {relatedProducts.length > 0 && (
        <section className="mt-16 pt-12 border-t border-[#E5E5E5] dark:border-[#262624]">
          <h2 className="font-display text-2xl font-bold text-[#171717] dark:text-[#F5F5F4] mb-6">
            Related Studio Marks
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      <Dialog
        open={inquiryOpen}
        onClose={() => setInquiryOpen(false)}
        title={`Ask Studio about ${product.title}`}
        description="Send a direct inquiry to Julian Vance regarding custom colorways or wordmark adjustments."
      >
        <form onSubmit={handleInquirySubmit} className="space-y-4">
          <div>
            <Label htmlFor="inquiry-subject">Subject</Label>
            <Input
              id="inquiry-subject"
              value={inquirySubject}
              onChange={(e) => setInquirySubject(e.target.value)}
              placeholder={`Customization question — ${product.title}`}
            />
          </div>
          <div>
            <Label htmlFor="inquiry-body">Message</Label>
            <Textarea
              id="inquiry-body"
              rows={4}
              required
              value={inquiryBody}
              onChange={(e) => setInquiryBody(e.target.value)}
              placeholder="Share your brand name or technical questions..."
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setInquiryOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Send Inquiry
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
};
