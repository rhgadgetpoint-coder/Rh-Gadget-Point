import { Grid2x2, Home, MessageCircle, Search, ShoppingBag } from 'lucide-react';
import { useStore } from '@/src/context/StoreContext';

interface MobileBottomNavProps {
  onNavigateSection: (sectionId: string) => void;
  onFocusSearch: () => void;
  onShowAllShop: () => void;
}

export function MobileBottomNav({
  onNavigateSection,
  onFocusSearch,
  onShowAllShop,
}: MobileBottomNavProps) {
  const { settings } = useStore();
  const whatsappUrl = `https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(
    `Hello ${settings.storeName}, I want to order a product.`
  )}`;

  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 h-14 bg-black/95 backdrop-blur-md border-t border-[#00B4FF]/65 shadow-[0_-4px_18px_rgba(0,180,255,0.2)] grid grid-cols-5"
    >
      <button
        type="button"
        onClick={() => onNavigateSection('hero-section')}
        className="flex flex-col items-center justify-center gap-0.5 text-[11px] text-slate-300 hover:text-[#00B4FF]"
      >
        <Home className="w-4 h-4" />
        <span>Home</span>
      </button>

      <button
        type="button"
        onClick={() => onNavigateSection('categories-section')}
        className="flex flex-col items-center justify-center gap-0.5 text-[11px] text-slate-300 hover:text-[#00B4FF]"
      >
        <Grid2x2 className="w-4 h-4" />
        <span>Categories</span>
      </button>

      <button
        type="button"
        onClick={onFocusSearch}
        className="flex flex-col items-center justify-center gap-0.5 text-[11px] text-slate-300 hover:text-[#00B4FF]"
      >
        <Search className="w-4 h-4" />
        <span>Search</span>
      </button>

      <button
        type="button"
        onClick={onShowAllShop}
        className="flex flex-col items-center justify-center gap-0.5 text-[11px] text-slate-300 hover:text-[#00B4FF]"
      >
        <ShoppingBag className="w-4 h-4" />
        <span>Shop</span>
      </button>

      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="flex flex-col items-center justify-center gap-0.5 text-[11px] text-[#00B4FF] font-semibold"
      >
        <MessageCircle className="w-4 h-4" />
        <span>WhatsApp</span>
      </a>
    </nav>
  );
}
