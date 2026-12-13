import { Heart } from 'lucide-react';
import { SmartImage } from '@/src/components/common/SmartImage';
import { useStore } from '@/src/context/StoreContext';
import { formatBDT } from '@/src/data/seedData';
import type { Product } from '@/src/types/store';

interface ProductCardProps {
  product: Product;
  compact?: boolean;
}

export function ProductCard({ product, compact = false }: ProductCardProps) {
  const { openBuyNow, setDetailProduct, isWishlisted, toggleWishlist } = useStore();
  const isOutOfStock = product.stockStatus === 'out_of_stock' || product.stockCount <= 0;
  const wished = isWishlisted(product.id);

  return (
    <article
      className={`group flex flex-col rounded-xl bg-[#05080E] neon-card-border transition-all duration-200 overflow-hidden ${
        compact ? 'min-w-0' : ''
      }`}
    >
      {/* 1:1 Product Image with Discount Badge & Wishlist Heart */}
      <div className="relative aspect-square w-full overflow-hidden bg-[#020408]">
        <button
          type="button"
          onClick={() => setDetailProduct(product)}
          className="w-full h-full block focus-visible:outline-none"
        >
          <SmartImage
            src={product.imageUrl}
            alt={product.name}
            aspectClass="aspect-square"
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
          />
        </button>

        {/* Discount Badge (Top-Left) */}
        {product.discountPercent > 0 && (
          <span className="absolute top-2 left-2 px-1.5 py-0.5 rounded bg-[#0099FF] text-white font-mono-num text-[10px] sm:text-xs font-bold shadow-[0_0_10px_rgba(0,163,255,0.6)]">
            -{product.discountPercent}%
          </span>
        )}

        {/* Wishlist Heart Icon (Top-Right) */}
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={wished ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          className={`absolute top-2 right-2 w-7 h-7 rounded-full bg-black/75 border flex items-center justify-center transition-colors cursor-pointer ${
            wished
              ? 'border-[#00B4FF] text-[#00B4FF]'
              : 'border-slate-700 text-slate-300 hover:border-[#00B4FF] hover:text-white'
          }`}
        >
          <Heart className={`w-3.5 h-3.5 ${wished ? 'fill-[#00B4FF]' : ''}`} />
        </button>
      </div>

      {/* Compact Content: Name -> Current & Old Price -> BUY NOW directly underneath */}
      <div className="flex flex-col flex-1 p-2.5 sm:p-3">
        <button
          type="button"
          onClick={() => setDetailProduct(product)}
          className="text-left focus-visible:outline-none"
        >
          <h3 className="font-display text-xs sm:text-sm font-semibold text-white group-hover:text-[#38BDF8] transition-colors line-clamp-2 leading-snug min-h-[2.25rem]">
            {product.name}
          </h3>
        </button>

        {/* Current Price & Old Price */}
        <div className="mt-1.5 mb-2 flex items-baseline flex-wrap gap-x-1.5 gap-y-0.5">
          <span className="font-mono-num text-sm sm:text-base font-bold text-[#00B4FF] tabular-nums">
            {formatBDT(product.price)}
          </span>
          {product.oldPrice > product.price && (
            <span className="font-mono-num text-[11px] sm:text-xs text-slate-500 line-through tabular-nums">
              {formatBDT(product.oldPrice)}
            </span>
          )}
        </div>

        {/* BUY NOW Button directly below price */}
        <button
          type="button"
          disabled={isOutOfStock}
          onClick={() => openBuyNow(product, 1)}
          className={`mt-auto w-full h-8 sm:h-9 rounded-lg text-[11px] sm:text-xs font-bold tracking-wide transition-all whitespace-nowrap ${
            isOutOfStock
              ? 'bg-slate-900 border border-slate-800 text-slate-500 cursor-not-allowed'
              : 'bg-gradient-to-r from-[#007BFF] to-[#00B4FF] hover:from-[#008EFF] hover:to-[#22CCFF] text-white shadow-[0_0_14px_rgba(0,163,255,0.45)] cursor-pointer'
          }`}
        >
          {isOutOfStock ? 'OUT OF STOCK' : 'BUY NOW'}
        </button>
      </div>
    </article>
  );
}
