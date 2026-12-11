import React from 'react';
import { ArrowRight } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { ProductCard } from '../../components/ProductCard';
import { LogoArtwork } from '../../components/LogoArtwork';
import { Breadcrumbs, Button } from '../../components/ui/Primitives';

export const CollectionsPage: React.FC<{ collectionSlug?: string }> = ({ collectionSlug }) => {
  const { collections, products, navigate, theme } = useStore();

  const selectedCollection = collectionSlug
    ? collections.find((c) => c.slug === collectionSlug)
    : undefined;

  if (selectedCollection) {
    const collectionProducts = products.filter((p) =>
      selectedCollection.productIds.includes(p.id)
    );

    return (
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <Breadcrumbs
          items={[
            { label: 'Home', onClick: () => navigate('/') },
            { label: 'Collections', onClick: () => navigate('/collections') },
            { label: selectedCollection.title },
          ]}
        />

        <div className="mt-6 pb-8 border-b border-[#E5E5E5] dark:border-[#262624] flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#737373] dark:text-[#A3A3A3]">
              Curated by {selectedCollection.curatedBy} · {collectionProducts.length} designs
            </p>
            <h1 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-[#171717] dark:text-[#F5F5F4]">
              {selectedCollection.title}
            </h1>
            <p className="mt-2 text-sm sm:text-base text-[#737373] dark:text-[#A3A3A3] max-w-2xl">
              {selectedCollection.description}
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={() => navigate('/collections')}>
            All collections
          </Button>
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {collectionProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Breadcrumbs
        items={[
          { label: 'Home', onClick: () => navigate('/') },
          { label: 'Collections' },
        ]}
      />

      <div className="mt-5 pb-8 border-b border-[#E5E5E5] dark:border-[#262624]">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#171717] dark:text-[#F5F5F4]">
          Curated Logo Collections
        </h1>
        <p className="mt-2 text-sm sm:text-base text-[#737373] dark:text-[#A3A3A3] max-w-2xl">
          Editorial groupings organized around visual discipline, industry context, and print application.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-8">
        {collections.map((col) => {
          const previewProducts = products
            .filter((p) => col.productIds.includes(p.id))
            .slice(0, 3);

          return (
            <article
              key={col.id}
              className="flex flex-col rounded-xl border border-[#E5E5E5] dark:border-[#262624] bg-[#FFFFFF] dark:bg-[#171716] overflow-hidden"
            >
              {col.coverImage ? (
                <div className="aspect-[16/9] bg-[#F8F8F7] dark:bg-[#1E1E1C] border-b border-[#E5E5E5] dark:border-[#262624] overflow-hidden">
                  <img
                    src={col.coverImage}
                    alt={col.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : (
                <div className="aspect-[16/9] bg-[#F8F8F7] dark:bg-[#1E1E1C] border-b border-[#E5E5E5] dark:border-[#262624] grid grid-cols-3 divide-x divide-[#E5E5E5] dark:divide-[#262624]">
                  {previewProducts.map((p) => (
                    <div key={p.id} className="flex items-center justify-center p-6">
                      <LogoArtwork svgId={p.svgId} surface={theme} className="w-24 h-16" />
                    </div>
                  ))}
                </div>
              )}

              <div className="p-6 flex flex-col flex-1">
                <div className="flex items-center justify-between gap-4 text-xs text-[#737373] dark:text-[#A3A3A3]">
                  <span>Curated by {col.curatedBy}</span>
                  <span className="tabular-nums">{col.productIds.length} marks</span>
                </div>
                <h2 className="mt-2 font-display text-xl font-semibold text-[#171717] dark:text-[#F5F5F4]">
                  {col.title}
                </h2>
                <p className="mt-2 text-sm text-[#737373] dark:text-[#A3A3A3] leading-relaxed flex-1">
                  {col.description}
                </p>
                <div className="mt-6 pt-4 border-t border-[#E5E5E5] dark:border-[#262624]">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => navigate(`/collections/${col.slug}`)}
                  >
                    Open Collection
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
