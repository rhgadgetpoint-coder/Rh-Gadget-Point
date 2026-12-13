import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { SmartImage } from '@/src/components/common/SmartImage';
import { useStore } from '@/src/context/StoreContext';
import { formatBDT } from '@/src/data/seedData';

export function CartDrawer() {
  const {
    cart,
    cartSubtotal,
    isCartOpen,
    setIsCartOpen,
    updateCartQuantity,
    removeFromCart,
    openCartCheckout,
    settings,
  } = useStore();

  if (!isCartOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm">
      <div
        className="w-full max-w-md h-full bg-[#090D15] border-l border-slate-800 flex flex-col shadow-2xl"
        role="dialog"
        aria-modal="true"
        aria-label="Shopping Cart"
      >
        <div className="px-5 h-16 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#00A3FF]" />
            <h2 className="font-display text-lg font-semibold text-white">Your Cart</h2>
          </div>
          <button
            type="button"
            onClick={() => setIsCartOpen(false)}
            aria-label="Close cart"
            className="w-9 h-9 rounded-lg border border-slate-800 flex items-center justify-center text-slate-400 hover:text-white hover:border-slate-600"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <ShoppingBag className="w-10 h-10 text-slate-600 mb-3" />
              <p className="font-display text-base font-medium text-slate-200 mb-1">
                Your shopping bag is empty
              </p>
              <p className="text-xs text-slate-400 max-w-xs">
                Add gadgets to your cart or click BUY NOW on any product for instant WhatsApp ordering.
              </p>
            </div>
          ) : (
            cart.map(({ product, quantity }) => (
              <div
                key={product.id}
                className="flex gap-3.5 p-3 rounded-xl bg-[#0F1522] border border-slate-800/80"
              >
                <div className="w-20 h-20 rounded-lg overflow-hidden shrink-0 bg-[#070A10]">
                  <SmartImage src={product.imageUrl} alt={product.name} />
                </div>
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-semibold text-white truncate">
                      {product.name}
                    </h3>
                    <button
                      type="button"
                      onClick={() => removeFromCart(product.id)}
                      aria-label={`Remove ${product.name}`}
                      className="text-slate-500 hover:text-rose-400 shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between mt-2">
                    <div className="flex items-center rounded-md border border-slate-700 bg-[#090D15]">
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(product.id, quantity - 1)}
                        aria-label="Decrease quantity"
                        className="w-7 h-7 flex items-center justify-center text-slate-300 hover:text-white"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-7 text-center font-mono-num text-xs font-semibold text-white">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(product.id, quantity + 1)}
                        aria-label="Increase quantity"
                        className="w-7 h-7 flex items-center justify-center text-slate-300 hover:text-white"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <span className="font-mono-num text-sm font-bold text-[#00A3FF] tabular-nums">
                      {formatBDT(product.price * quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {cart.length > 0 && (
          <div className="p-5 border-t border-slate-800 bg-[#0B0F17] space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-400">Subtotal / উপ-মোট</span>
              <span className="font-mono-num text-lg font-bold text-white tabular-nums">
                {formatBDT(cartSubtotal)}
              </span>
            </div>
            <p className="text-xs text-slate-400">
              {cartSubtotal >= settings.freeDeliveryThreshold
                ? 'Eligible for Free Nationwide Delivery'
                : `Add ${formatBDT(settings.freeDeliveryThreshold - cartSubtotal)} more for free delivery`}
            </p>
            <button
              type="button"
              onClick={openCartCheckout}
              className="w-full h-11 rounded-lg bg-[#00A3FF] hover:bg-[#22B2FF] text-[#04070D] font-semibold text-sm transition-all electric-glow cursor-pointer"
            >
              Proceed to Checkout / অর্ডার করুন
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
