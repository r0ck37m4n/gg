import React, { useState } from 'react';
import { ArrowRight, Check, Search, ShieldCheck } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { ProductCard } from '../../components/ProductCard';
import { Button, Input } from '../../components/ui/Primitives';
import {
  HERO_SHOWCASE_IMAGE,
  TESTIMONIALS,
} from '../../data/mockData';
import { formatCurrency } from '../../lib/utils';

export const HomePage: React.FC = () => {
  const { navigate, products, categories, collections } = useStore();
  const [heroQuery, setHeroQuery] = useState('');
  const [activeCatalogTab, setActiveCatalogTab] = useState<'featured' | 'new'>('featured');
  const [heroImgError, setHeroImgError] = useState(false);

  const featuredProducts = products
    .filter((p) => p.status === 'published' && p.featured)
    .slice(0, 6);
  const newArrivalProducts = products
    .filter((p) => p.status === 'published' && p.isNewArrival)
    .slice(0, 6);
  const visibleShowcase = activeCatalogTab === 'featured' ? featuredProducts : newArrivalProducts;

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = heroQuery.trim();
    navigate(q ? `/explore?q=${encodeURIComponent(q)}` : '/explore');
  };

  return (
    <div>
      {/* 1. Hero Section */}
      <section className="border-b border-[#E5E5E5] dark:border-[#262624]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-medium text-[#737373] dark:text-[#A3A3A3]">
                Independent Identity Studio · Ready-to-Launch Vector Marks
              </p>
              <h1 className="mt-3 font-display text-4xl sm:text-5xl font-bold tracking-tight text-[#171717] dark:text-[#F5F5F4] leading-[1.08] [text-wrap:balance]">
                Distinctive brand marks, built once and licensed cleanly.
              </h1>
              <p className="mt-5 text-base text-[#737373] dark:text-[#A3A3A3] max-w-xl leading-relaxed">
                Explore a single-studio archive of original lettermarks, monograms, and geometric symbols. Acquire instant commercial rights or claim a mark exclusively so it is retired forever.
              </p>

              <form onSubmit={handleHeroSearch} className="mt-7 flex flex-col sm:flex-row gap-2.5 max-w-lg">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-[#737373] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <Input
                    value={heroQuery}
                    onChange={(e) => setHeroQuery(e.target.value)}
                    placeholder="Search by style, industry, or keyword..."
                    aria-label="Search logo designs"
                    className="pl-10 h-11"
                  />
                </div>
                <Button type="submit" variant="accent" size="lg">
                  Search Marks
                </Button>
              </form>

              <div className="mt-6 flex flex-wrap items-center gap-4">
                <Button variant="primary" size="md" onClick={() => navigate('/explore')}>
                  Explore Catalog
                  <ArrowRight className="w-4 h-4" />
                </Button>
                <Button variant="outline" size="md" onClick={() => navigate('/collections')}>
                  View Collections
                </Button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[280px] rounded-xl overflow-hidden border border-[#E5E5E5] dark:border-[#262624] bg-[#F8F8F7] dark:bg-[#171716]">
                {!heroImgError ? (
                  <img
                    src={HERO_SHOWCASE_IMAGE}
                    alt="Minimalist studio flat-lay of embossed stationery and brand guidelines"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center p-10 text-center">
                    <div>
                      <p className="font-display text-2xl font-bold text-[#171717] dark:text-[#F5F5F4]">
                        LogoStore Studio Archive
                      </p>
                      <p className="mt-2 text-sm text-[#737373]">
                        Precision vector marks in AI, EPS, SVG, and PDF formats.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Key Studio Guarantees Strip */}
          <div className="mt-12 pt-8 border-t border-[#E5E5E5] dark:border-[#262624] grid grid-cols-2 lg:grid-cols-4 gap-6">
            <div>
              <p className="text-xl font-display font-bold text-[#171717] dark:text-[#F5F5F4] tabular-nums">
                {products.filter((p) => p.status === 'published').length} Available
              </p>
              <p className="mt-1 text-xs text-[#737373] dark:text-[#A3A3A3]">
                Curated original marks ready for launch
              </p>
            </div>
            <div>
              <p className="text-xl font-display font-bold text-[#171717] dark:text-[#F5F5F4]">
                Single Studio
              </p>
              <p className="mt-1 text-xs text-[#737373] dark:text-[#A3A3A3]">
                Consistent geometric and print quality standards
              </p>
            </div>
            <div>
              <p className="text-xl font-display font-bold text-[#171717] dark:text-[#F5F5F4]">
                2 License Tiers
              </p>
              <p className="mt-1 text-xs text-[#737373] dark:text-[#A3A3A3]">
                Exclusive retirement or non-exclusive commercial
              </p>
            </div>
            <div>
              <p className="text-xl font-display font-bold text-[#171717] dark:text-[#F5F5F4]">
                AI · EPS · SVG · PDF
              </p>
              <p className="mt-1 text-xs text-[#737373] dark:text-[#A3A3A3]">
                Complete master vector archive on checkout
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Featured Collections & Popular Categories */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#171717] dark:text-[#F5F5F4]">
              Curated Collections
            </h2>
            <p className="mt-1.5 text-sm text-[#737373] dark:text-[#A3A3A3]">
              Thematic groupings designed for cohesive digital and tactile brand systems.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/collections')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#171717] dark:text-[#F5F5F4] hover:text-[#FA6D45] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            All collections
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {collections.slice(0, 2).map((col) => (
            <button
              key={col.id}
              type="button"
              onClick={() => navigate(`/collections/${col.slug}`)}
              className="group text-left rounded-xl border border-[#E5E5E5] dark:border-[#262624] bg-[#FFFFFF] dark:bg-[#171716] overflow-hidden hover:-translate-y-0.5 transition-transform duration-200 cursor-pointer"
            >
              {col.coverImage && (
                <div className="aspect-[16/9] overflow-hidden bg-[#F8F8F7] dark:bg-[#1E1E1C] border-b border-[#E5E5E5] dark:border-[#262624]">
                  <img
                    src={col.coverImage}
                    alt={col.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                </div>
              )}
              <div className="p-6">
                <div className="flex items-center justify-between gap-4">
                  <h3 className="font-display text-lg font-semibold text-[#171717] dark:text-[#F5F5F4]">
                    {col.title}
                  </h3>
                  <span className="text-xs font-medium text-[#737373] tabular-nums whitespace-nowrap">
                    {col.productIds.length} marks
                  </span>
                </div>
                <p className="mt-2 text-sm text-[#737373] dark:text-[#A3A3A3] leading-relaxed">
                  {col.description}
                </p>
              </div>
            </button>
          ))}
        </div>

        {/* Popular Categories Row */}
        <div className="mt-12 pt-10 border-t border-[#E5E5E5] dark:border-[#262624]">
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-display text-lg font-semibold text-[#171717] dark:text-[#F5F5F4]">
              Browse by Industry
            </h3>
            <button
              type="button"
              onClick={() => navigate('/explore')}
              className="text-xs font-medium text-[#737373] hover:text-[#171717] dark:hover:text-[#F5F5F4] cursor-pointer"
            >
              View full index
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {categories.map((cat) => {
              const count = products.filter(
                (p) => p.categoryId === cat.id && p.status === 'published'
              ).length;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => navigate(`/categories/${cat.slug}`)}
                  className="flex items-center justify-between p-4 rounded-xl border border-[#E5E5E5] dark:border-[#262624] bg-[#FFFFFF] dark:bg-[#171716] hover:bg-[#F8F8F7] dark:hover:bg-[#1F1F1D] transition-colors text-left cursor-pointer"
                >
                  <div className="min-w-0 pr-3">
                    <p className="text-sm font-semibold text-[#171717] dark:text-[#F5F5F4] truncate">
                      {cat.name}
                    </p>
                    <p className="mt-0.5 text-xs text-[#737373] dark:text-[#A3A3A3] truncate">
                      {cat.description}
                    </p>
                  </div>
                  <span className="text-xs font-medium text-[#737373] tabular-nums shrink-0">
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Featured Products & New Arrivals */}
      <section className="bg-[#F8F8F7] dark:bg-[#141413] border-y border-[#E5E5E5] dark:border-[#262624]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#171717] dark:text-[#F5F5F4]">
                Studio Selection
              </h2>
              <p className="mt-1.5 text-sm text-[#737373] dark:text-[#A3A3A3]">
                Switch between featured studio highlights and our latest catalog additions.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="inline-flex p-1 rounded-lg bg-[#FFFFFF] dark:bg-[#1E1E1C] border border-[#E5E5E5] dark:border-[#262624]">
                <button
                  type="button"
                  onClick={() => setActiveCatalogTab('featured')}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-md whitespace-nowrap cursor-pointer transition-colors ${
                    activeCatalogTab === 'featured'
                      ? 'bg-[#171717] text-white dark:bg-[#F5F5F4] dark:text-[#171717]'
                      : 'text-[#737373] hover:text-[#171717] dark:hover:text-[#F5F5F4]'
                  }`}
                >
                  Featured Marks
                </button>
                <button
                  type="button"
                  onClick={() => setActiveCatalogTab('new')}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-md whitespace-nowrap cursor-pointer transition-colors ${
                    activeCatalogTab === 'new'
                      ? 'bg-[#171717] text-white dark:bg-[#F5F5F4] dark:text-[#171717]'
                      : 'text-[#737373] hover:text-[#171717] dark:hover:text-[#F5F5F4]'
                  }`}
                >
                  New Arrivals
                </button>
              </div>
              <Button variant="outline" size="sm" onClick={() => navigate('/explore')}>
                Explore all
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleShowcase.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* 4. Licensing & Why Choose LogoStore */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#171717] dark:text-[#F5F5F4] [text-wrap:balance]">
              Clear licensing designed for real company launches.
            </h2>
            <p className="mt-3 text-sm text-[#737373] dark:text-[#A3A3A3] leading-relaxed">
              Every design in LogoStore is crafted in-house by a single studio—never crowd-sourced or auto-generated. Choose the license tier that matches your stage of growth.
            </p>
            <div className="mt-6 space-y-3 text-sm text-[#171717] dark:text-[#F5F5F4]">
              <div className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
                <span>Verified mathematical vector geometry checked down to 8mm print size.</span>
              </div>
              <div className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
                <span>Unique verifiable license ID issued immediately after checkout.</span>
              </div>
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[#FA6D45] shrink-0 mt-0.5" />
                <span>
                  Note: Exclusive licenses retire the mark from our catalog permanently, though formal trademark filing remains separate.
                </span>
              </div>
            </div>
            <div className="mt-6">
              <Button variant="outline" size="sm" onClick={() => navigate('/faq')}>
                Read Licensing FAQ
              </Button>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="p-6 rounded-xl border border-[#E5E5E5] dark:border-[#262624] bg-[#FFFFFF] dark:bg-[#171716]">
              <p className="text-xs font-medium text-[#737373] dark:text-[#A3A3A3]">
                Non-Exclusive Commercial
              </p>
              <p className="mt-2 font-display text-2xl font-bold text-[#171717] dark:text-[#F5F5F4] tabular-nums">
                From {formatCurrency(175)}
              </p>
              <p className="mt-2 text-sm text-[#737373] dark:text-[#A3A3A3] leading-relaxed">
                Ideal for early-stage products, internal initiatives, and lean budgets.
              </p>
              <ul className="mt-5 space-y-2 text-xs text-[#171717] dark:text-[#F5F5F4] pt-4 border-t border-[#E5E5E5] dark:border-[#262624]">
                <li>• Unlimited web, print & product usage</li>
                <li>• Unique buyer license record</li>
                <li>• Full AI, EPS, SVG & PDF source archive</li>
                <li>• Design remains listed for other buyers</li>
              </ul>
            </div>

            <div className="p-6 rounded-xl border border-[#171717] dark:border-[#F5F5F4] bg-[#FFFFFF] dark:bg-[#171716]">
              <p className="text-xs font-medium text-[#FA6D45]">
                Exclusive Acquisition
              </p>
              <p className="mt-2 font-display text-2xl font-bold text-[#171717] dark:text-[#F5F5F4] tabular-nums">
                From {formatCurrency(1150)}
              </p>
              <p className="mt-2 text-sm text-[#737373] dark:text-[#A3A3A3] leading-relaxed">
                One-time buyout for funded startups and established brands seeking sole rights.
              </p>
              <ul className="mt-5 space-y-2 text-xs text-[#171717] dark:text-[#F5F5F4] pt-4 border-t border-[#E5E5E5] dark:border-[#262624]">
                <li>• Immediately removed from LogoStore catalog</li>
                <li>• Sole commercial ownership documentation</li>
                <li>• Full AI, EPS, SVG & PDF source archive</li>
                <li>• Direct studio color/wordmark adjustment</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Testimonials */}
        <div className="mt-16 pt-14 border-t border-[#E5E5E5] dark:border-[#262624]">
          <h2 className="font-display text-2xl font-bold text-[#171717] dark:text-[#F5F5F4] mb-8">
            Trusted by Founders & Studios
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((item) => (
              <blockquote
                key={item.id}
                className="flex flex-col justify-between p-6 rounded-xl border border-[#E5E5E5] dark:border-[#262624] bg-[#F8F8F7]/60 dark:bg-[#171716]"
              >
                <p className="text-sm text-[#171717] dark:text-[#F5F5F4] leading-relaxed">
                  “{item.quote}”
                </p>
                <footer className="mt-6 pt-4 border-t border-[#E5E5E5] dark:border-[#262624]">
                  <p className="text-sm font-semibold text-[#171717] dark:text-[#F5F5F4]">
                    {item.author}
                  </p>
                  <p className="text-xs text-[#737373] dark:text-[#A3A3A3]">
                    {item.role}, {item.company}
                  </p>
                  <p className="mt-1 text-xs font-medium text-[#16A34A] dark:text-[#22C55E]">
                    {item.outcome}
                  </p>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>

        {/* Final CTA */}
        <div className="mt-16 rounded-xl border border-[#E5E5E5] dark:border-[#262624] bg-[#171717] text-white p-8 sm:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold [text-wrap:balance]">
              Ready to select your brand’s permanent mark?
            </h2>
            <p className="mt-2 text-sm text-[#A3A3A3] max-w-xl">
              Browse all original logo designs, compare licensing tiers, and download complete vector deliverables in minutes.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Button variant="accent" size="lg" onClick={() => navigate('/explore')}>
              Explore All Logos
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="border-white/25 text-white hover:bg-white/10"
              onClick={() => navigate('/contact')}
            >
              Contact Studio
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
};
