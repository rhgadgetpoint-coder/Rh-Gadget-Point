import { useEffect, useState } from 'react';
import { Check, Minus, Plus, ShieldCheck, ShoppingCart, Truck, X } from 'lucide-react';
import { SmartImage } from '@/src/components/common/SmartImage';
import { useStore } from '@/src/context/StoreContext';
import { formatBDT } from '@/src/data/seedData';

export function ProductDetailModal() {
  const {
    detailProduct,
    setDetailProduct,
    categories,
    openBuyNow,
    addToCart,
    settings,
  } = useStore();
  const [qty, setQty] = useState(1);

  useEffect(() => {
    setQty(1);
  }, [detailProduct?.id]);

  if (!detailProduct) return null;

  const categoryName =
    categories.find((c) => c.id === detailProduct.categoryId)?.name || 'Gadgets';
  const isOutOfStock =
    detailProduct.stockStatus === 'out_of_stock' || detailProduct.stockCount <= 0;
  const maxQty = Math.max(1, detailProduct.stockCount || 1);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
    >
      <div className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl bg-[#0B0F17] border border-slate-800 shadow-2xl">
        <button
          type="button"
          onClick={() => setDetailProduct(null)}
          aria-label="Close product details"
          className="absolute top-4 right-4 z-10 w-10 h-10 rounded-lg bg-[#111827] border border-slate-700 text-slate-300 hover:text-white hover:border-[#00A3FF] flex items-center justify-center transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* Gallery */}
          <div className="bg-[#070A10] p-6 flex items-center justify-center border-b md:border-b-0 md:border-r border-slate-800/80">
            <div className="w-full max-w-sm aspect-square rounded-xl overflow-hidden border border-slate-800/80">
              <SmartImage
                src={detailProduct.imageUrl}
                alt={detailProduct.name}
                aspectClass="aspect-square"
              />
            </div>
          </div>

          {/* Contiguous Purchase Module */}
          <div className="p-6 sm:p-8 flex flex-col">
            <div className="flex items-center gap-2 text-xs text-slate-400 mb-2">
              <span>{categoryName}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-num">{detailProduct.sku}</span>
              <span aria-hidden="true">·</span>
              <span
                className={
                  isOutOfStock
                    ? 'text-rose-400 font-medium'
                    : detailProduct.stockStatus === 'low_stock'
                      ? 'text-amber-400 font-medium'
                      : 'text-sky-400 font-medium'
                }
              >
                {isOutOfStock
                  ? 'Out of Stock'
                  : detailProduct.stockStatus === 'low_stock'
                    ? `Only ${detailProduct.stockCount} left`
                    : `In Stock (${detailProduct.stockCount} units)`}
              </span>
            </div>

            <h2
              id="pdp-title"
              className="font-display text-2xl sm:text-3xl font-bold text-white leading-tight mb-3"
            >
              {detailProduct.name}
            </h2>

            <div className="flex items-baseline gap-3 mb-4">
              <span className="font-mono-num text-2xl font-bold text-white tabular-nums">
                {formatBDT(detailProduct.price)}
              </span>
              {detailProduct.oldPrice > detailProduct.price && (
                <span className="font-mono-num text-sm text-slate-500 line-through tabular-nums">
                  {formatBDT(detailProduct.oldPrice)}
                </span>
              )}
              {detailProduct.discountPercent > 0 && (
                <span className="font-mono-num text-xs font-semibold text-[#00A3FF]">
                  {detailProduct.discountPercent}% OFF
                </span>
              )}
            </div>

            <p className="text-sm text-slate-300 leading-relaxed mb-5">
              {detailProduct.description}
            </p>

            {detailProduct.specs.length > 0 && (
              <div className="mb-6">
                <h3 className="text-xs font-semibold text-slate-400 tracking-wide mb-2.5">
                  Key Specifications
                </h3>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {detailProduct.specs.map((spec, idx) => (
                    <li
                      key={idx}
                      className="flex items-center gap-2 text-xs text-slate-200 bg-[#101725] border border-slate-800/80 rounded-lg px-3 py-2"
                    >
                      <Check className="w-3.5 h-3.5 text-[#00A3FF] shrink-0" />
                      <span className="truncate">{spec}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Quantity & Actions */}
            <div className="mt-auto space-y-3 pt-4 border-t border-slate-800/80">
              {!isOutOfStock && (
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-300">Quantity / পরিমাণ</span>
                  <div className="flex items-center rounded-lg border border-slate-700 bg-[#0D131F]">
                    <button
                      type="button"
                      onClick={() => setQty((q) => Math.max(1, q - 1))}
                      aria-label="Decrease quantity"
                      className="w-9 h-9 flex items-center justify-center text-slate-300 hover:text-white"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-10 text-center font-mono-num text-sm font-semibold text-white">
                      {qty}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQty((q) => Math.min(maxQty, q + 1))}
                      aria-label="Increase quantity"
                      className="w-9 h-9 flex items-center justify-center text-slate-300 hover:text-white"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-2.5">
                <button
                  type="button"
                  disabled={isOutOfStock}
                  onClick={() => openBuyNow(detailProduct, qty)}
                  className={`flex-1 h-11 px-5 rounded-lg font-semibold text-sm transition-all ${
                    isOutOfStock
                      ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                      : 'bg-[#00A3FF] hover:bg-[#22B2FF] text-[#04070D] electric-glow cursor-pointer'
                  }`}
                >
                  {isOutOfStock
                    ? 'Currently Unavailable'
                    : `BUY NOW · ${formatBDT(detailProduct.price * qty)}`}
                </button>
                <button
                  type="button"
                  disabled={isOutOfStock}
                  onClick={() => {
                    addToCart(detailProduct, qty);
                    setDetailProduct(null);
                  }}
                  className={`h-11 px-4 rounded-lg border text-sm font-medium flex items-center justify-center gap-2 transition-colors ${
                    isOutOfStock
                      ? 'border-slate-800 text-slate-600 cursor-not-allowed'
                      : 'border-slate-700 bg-[#0F1624] text-slate-200 hover:border-[#00A3FF] hover:text-white cursor-pointer'
                  }`}
                >
                  <ShoppingCart className="w-4 h-4" />
                  <span>Add to Cart</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-2 text-xs text-slate-400">
                <span className="flex items-center gap-1.5">
                  <Truck className="w-3.5 h-3.5 text-[#00A3FF]" />
                  Dhaka {formatBDT(settings.deliveryFeeDhaka)} · Free over{' '}
                  {formatBDT(settings.freeDeliveryThreshold)}
                </span>
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#00A3FF]" />
                  Official Warranty Included
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
