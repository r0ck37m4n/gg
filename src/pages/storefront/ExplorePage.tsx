import React, { useEffect, useMemo, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { ProductCard } from '../../components/ProductCard';
import { Breadcrumbs, Button, Input, Pagination, Select, Tabs } from '../../components/ui/Primitives';
import { EmptyState } from '../../components/ui/Feedback';
import {
  AvailabilityFilter,
  filterAndSortProducts,
  paginateItems,
  PriceRangeFilter,
  SortOption,
} from '../../lib/marketplace';
import type { LogoStyle } from '../../types/marketplace';

const LOGO_STYLES: Array<LogoStyle | 'all'> = [
  'all',
  'Lettermark',
  'Wordmark',
  'Abstract Symbol',
  'Geometric Mark',
  'Emblem',
  'Monogram',
];

export const ExplorePage: React.FC<{ categorySlug?: string }> = ({ categorySlug }) => {
  const { products, categories, navigate, route } = useStore();

  const initialQuery = useMemo(() => {
    const idx = route.indexOf('?');
    if (idx === -1) return '';
    return new URLSearchParams(route.slice(idx)).get('q') || '';
  }, [route]);

  const activeCategory = useMemo(
    () => (categorySlug ? categories.find((c) => c.slug === categorySlug) : undefined),
    [categories, categorySlug]
  );

  const [query, setQuery] = useState(initialQuery);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>(
    activeCategory?.id || 'all'
  );
  const [style, setStyle] = useState<LogoStyle | 'all'>('all');
  const [priceRange, setPriceRange] = useState<PriceRangeFilter>('all');
  const [availability, setAvailability] = useState<AvailabilityFilter>('all');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [page, setPage] = useState(1);

  useEffect(() => {
    setSelectedCategoryId(activeCategory?.id || 'all');
    setPage(1);
  }, [activeCategory?.id]);

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  const filtered = useMemo(
    () =>
      filterAndSortProducts(products, {
        query,
        categoryId: selectedCategoryId,
        style,
        priceRange,
        availability,
        sortBy,
      }),
    [products, query, selectedCategoryId, style, priceRange, availability, sortBy]
  );

  const paginated = useMemo(() => paginateItems(filtered, page, 9), [filtered, page]);

  const resetFilters = () => {
    setQuery('');
    setSelectedCategoryId(activeCategory?.id || 'all');
    setStyle('all');
    setPriceRange('all');
    setAvailability('all');
    setSortBy('featured');
    setPage(1);
  };

  const hasActiveFilters =
    Boolean(query.trim()) ||
    (!activeCategory && selectedCategoryId !== 'all') ||
    style !== 'all' ||
    priceRange !== 'all' ||
    availability !== 'all';

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Breadcrumbs
        items={[
          { label: 'Home', onClick: () => navigate('/') },
          ...(activeCategory
            ? [
                { label: 'Explore Logos', onClick: () => navigate('/explore') },
                { label: activeCategory.name },
              ]
            : [{ label: 'Explore Logos' }]),
        ]}
      />

      {/* Header */}
      <div className="mt-5 pb-8 border-b border-[#E5E5E5] dark:border-[#262624]">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#171717] dark:text-[#F5F5F4]">
          {activeCategory ? activeCategory.name : 'Explore Logo Catalog'}
        </h1>
        <p className="mt-2 text-sm sm:text-base text-[#737373] dark:text-[#A3A3A3] max-w-2xl">
          {activeCategory
            ? activeCategory.description
            : 'Filter original vector logos by industry, typographic style, license availability, and price.'}
        </p>

        {/* Availability Tabs */}
        <div className="mt-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <Tabs<AvailabilityFilter>
            value={availability}
            onChange={(val) => {
              setAvailability(val);
              setPage(1);
            }}
            options={[
              { value: 'all', label: 'All Marks' },
              { value: 'featured', label: 'Featured' },
              { value: 'new-arrivals', label: 'New Arrivals' },
              { value: 'exclusive-available', label: 'Exclusive Available' },
            ]}
          />

          <p className="text-xs text-[#737373] dark:text-[#A3A3A3] tabular-nums">
            Showing {paginated.totalItems} {paginated.totalItems === 1 ? 'design' : 'designs'}
          </p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="py-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-center">
        <div className="lg:col-span-4 relative">
          <Search className="w-4 h-4 text-[#737373] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <Input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Search titles, tags, industries..."
            aria-label="Search logos"
            className="pl-10"
          />
        </div>

        {!activeCategory && (
          <div className="lg:col-span-2">
            <Select
              aria-label="Filter by category"
              value={selectedCategoryId}
              onChange={(e) => {
                setSelectedCategoryId(e.target.value);
                setPage(1);
              }}
            >
              <option value="all">All Categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </Select>
          </div>
        )}

        <div className={activeCategory ? 'lg:col-span-3' : 'lg:col-span-2'}>
          <Select
            aria-label="Filter by style"
            value={style}
            onChange={(e) => {
              setStyle(e.target.value as LogoStyle | 'all');
              setPage(1);
            }}
          >
            {LOGO_STYLES.map((s) => (
              <option key={s} value={s}>
                {s === 'all' ? 'All Logo Styles' : s}
              </option>
            ))}
          </Select>
        </div>

        <div className={activeCategory ? 'lg:col-span-3' : 'lg:col-span-2'}>
          <Select
            aria-label="Filter by price"
            value={priceRange}
            onChange={(e) => {
              setPriceRange(e.target.value as PriceRangeFilter);
              setPage(1);
            }}
          >
            <option value="all">All Price Tiers</option>
            <option value="under-300">Non-Exclusive (&lt; $300)</option>
            <option value="300-1000">$300 – $1,000</option>
            <option value="1000-plus">Exclusive ($1,000+)</option>
          </Select>
        </div>

        <div className="lg:col-span-2">
          <Select
            aria-label="Sort logos"
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value as SortOption);
              setPage(1);
            }}
          >
            <option value="featured">Sort: Featured</option>
            <option value="newest">Sort: Newest</option>
            <option value="popular">Sort: Popular</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </Select>
        </div>
      </div>

      {hasActiveFilters && (
        <div className="mb-6 flex items-center justify-between text-xs text-[#737373]">
          <span className="inline-flex items-center gap-1.5">
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Filters applied
          </span>
          <Button variant="ghost" size="sm" onClick={resetFilters}>
            <X className="w-3.5 h-3.5" />
            Clear all filters
          </Button>
        </div>
      )}

      {/* Product Grid */}
      {paginated.items.length === 0 ? (
        <EmptyState
          title="No matching logos found"
          description="Try broadening your search keywords or resetting the category and price filters."
          actionLabel="Reset filters"
          onAction={resetFilters}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {paginated.items.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}

      <div className="mt-10">
        <Pagination
          currentPage={paginated.currentPage}
          totalPages={paginated.totalPages}
          onPageChange={setPage}
        />
      </div>
    </div>
  );
};
