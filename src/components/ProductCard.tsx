import React from 'react';
import { ArrowUpRight, Heart } from 'lucide-react';
import { LogoArtwork } from './LogoArtwork';
import { useStore } from '../context/StoreContext';
import { cn, formatCurrency } from '../lib/utils';
import type { LogoProduct } from '../types/marketplace';

export const ProductCard: React.FC<{ product: LogoProduct }> = ({ product }) => {
  const { navigate, favorites, toggleFavorite, theme } = useStore();
  const isFavorited = favorites.includes(product.id);
  const isSoldExclusive = product.status === 'sold_exclusive';

  const openDetail = () => {
    navigate(`/logos/${product.slug}`);
  };

  return (
    <article
      className="group flex flex-col rounded-xl border border-[#E5E5E5] dark:border-[#262624] bg-[#FFFFFF] dark:bg-[#171716] overflow-hidden transition-transform duration-200 hover:-translate-y-0.5"
      data-testid={`product-card-${product.slug}`}
    >
      {/* Prominent Logo Preview Area */}
      <div className="relative aspect-[4/3] bg-[#F8F8F7] dark:bg-[#1E1E1C] border-b border-[#E5E5E5] dark:border-[#262624] flex items-center justify-center p-8">
        <button
          type="button"
          onClick={openDetail}
          aria-label={`View details for ${product.title}`}
          className="w-full h-full flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FA6D45] rounded-lg"
        >
          <LogoArtwork
            svgId={product.svgId}
            primaryColor={product.primaryColor}
            accentColor={product.accentColor}
            surface={theme}
            className="w-56 h-36 transition-transform duration-200 group-hover:scale-[1.03]"
          />
        </button>

        {/* Favorite Toggle */}
        <button
          type="button"
          onClick={() => toggleFavorite(product.id)}
          aria-label={isFavorited ? `Remove ${product.title} from favorites` : `Save ${product.title} to favorites`}
          aria-pressed={isFavorited}
          className={cn(
            'absolute top-3 right-3 w-9 h-9 rounded-lg flex items-center justify-center border transition-colors cursor-pointer',
            isFavorited
              ? 'bg-[#FFFFFF] dark:bg-[#171716] border-[#FA6D45]/40 text-[#FA6D45]'
              : 'bg-[#FFFFFF]/90 dark:bg-[#171716]/90 border-[#E5E5E5] dark:border-[#2E2E2B] text-[#737373] hover:text-[#171717] dark:hover:text-[#F5F5F4]'
          )}
        >
          <Heart className={cn('w-4 h-4', isFavorited && 'fill-[#FA6D45]')} />
        </button>
      </div>

      {/* Product Info */}
      <div className="flex flex-col flex-1 p-5">
        <div className="flex items-center justify-between gap-2 text-xs text-[#737373] dark:text-[#A3A3A3]">
          <span className="truncate">
            {product.style} · {product.categoryName}
          </span>
          <span
            className={cn(
              'shrink-0 font-medium',
              isSoldExclusive ? 'text-[#737373]' : 'text-[#16A34A] dark:text-[#22C55E]'
            )}
          >
            {isSoldExclusive ? 'Sold Exclusive' : 'Exclusive Open'}
          </span>
        </div>

        <div className="mt-2 flex items-baseline justify-between gap-3">
          <h3 className="text-base font-semibold text-[#171717] dark:text-[#F5F5F4] truncate">
            <button
              type="button"
              onClick={openDetail}
              className="hover:underline underline-offset-4 text-left cursor-pointer"
            >
              {product.title}
            </button>
          </h3>
          <span className="text-sm font-semibold text-[#171717] dark:text-[#F5F5F4] tabular-nums shrink-0">
            {isSoldExclusive ? 'Acquired' : `From ${formatCurrency(product.nonExclusivePrice)}`}
          </span>
        </div>

        <p className="mt-1.5 text-sm text-[#737373] dark:text-[#A3A3A3] line-clamp-2 leading-relaxed">
          {product.shortDescription}
        </p>

        <div className="mt-auto pt-4 flex items-center justify-between border-t border-[#E5E5E5]/70 dark:border-[#262624]">
          <span className="text-xs text-[#737373] dark:text-[#A3A3A3] tabular-nums">
            {isSoldExclusive
              ? 'No longer available'
              : `Exclusive ${formatCurrency(product.exclusivePrice)}`}
          </span>
          <button
            type="button"
            onClick={openDetail}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#171717] dark:text-[#F5F5F4] hover:text-[#FA6D45] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            View details
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </article>
  );
};
