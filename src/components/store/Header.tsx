import React, { useState } from 'react';
import {
  Bell,
  Flame,
  Grid2x2,
  Heart,
  Menu,
  MessageCircle,
  Package,
  Search,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  User as UserIcon,
  X,
  Zap,
} from 'lucide-react';
import { useStore } from '@/src/context/StoreContext';
import { formatBDT } from '@/src/data/seedData';

interface HeaderProps {
  onNavigateSection: (sectionId: string) => void;
  onShowAllShop: () => void;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
}

export function Header({
  onNavigateSection,
  onShowAllShop,
  searchInputRef,
}: HeaderProps) {
  const {
    settings,
    searchQuery,
    setSearchQuery,
    cartCount,
    setIsCartOpen,
    currentUser,
    customerOrders,
    setIsCustomerAccountOpen,
    isAdminAuthorized,
    setActiveView,
    categories,
    setSelectedCategoryId,
    products,
    wishlistIds,
    setDetailProduct,
  } = useStore();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const hotDealItems = products.filter((p) => p.isHotDeal).slice(0, 3);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    if (e.target.value.trim().length > 0) {
      onShowAllShop();
    }
  };

  const handleAdminClick = () => {
    setDrawerOpen(false);
    setActiveView(isAdminAuthorized ? 'admin-dashboard' : 'admin-login');
  };

  const whatsappUrl = `https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(
    `Hello ${settings.storeName}, I need assistance.`
  )}`;

  return (
    <>
      <header className="sticky top-0 z-40 bg-black/95 backdrop-blur-md border-b border-[#00B4FF]/65 shadow-[0_2px_18px_rgba(0,180,255,0.22)]">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-4">
          {/* Left: Hamburger + Brand */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open menu"
              className="w-9 h-9 rounded-lg border border-[#00B4FF]/50 bg-[#05080F] text-[#00B4FF] hover:text-white hover:border-[#00D4FF] flex items-center justify-center transition-colors cursor-pointer"
            >
              <Menu className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => onNavigateSection('hero-section')}
              className="flex items-center gap-2 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00B4FF] rounded-lg"
            >
              <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-md bg-[#00A3FF]/15 border border-[#00B4FF]/70 flex items-center justify-center text-[#00B4FF] shadow-[0_0_10px_rgba(0,180,255,0.3)]">
                <Zap className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </span>
              <span className="font-display text-xs sm:text-base font-bold tracking-wide text-white whitespace-nowrap">
                {settings.storeName}
              </span>
            </button>
          </div>

          {/* Center: Compact Search Bar */}
          <div className="flex-1 max-w-md min-w-0">
            <div className="relative">
              <Search className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#00B4FF] absolute left-2.5 sm:left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="search"
                value={searchQuery}
                onChange={handleSearchChange}
                placeholder="Search gadgets..."
                aria-label="Search gadgets"
                className="w-full h-9 sm:h-10 pl-8 sm:pl-9 pr-7 rounded-lg bg-[#05080F] border border-[#00B4FF]/55 text-xs sm:text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#00D4FF] focus:shadow-[0_0_12px_rgba(0,180,255,0.3)] transition-all"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Right: Customer Account/Orders + Notification + Cart */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 relative">
            <button
              type="button"
              onClick={() => setIsCustomerAccountOpen(true)}
              aria-label={currentUser ? 'My Account and Orders' : 'Customer Login'}
              title={currentUser ? 'My Orders' : 'Customer Login'}
              className={`relative h-9 px-2 sm:px-2.5 rounded-lg border flex items-center gap-1.5 text-xs font-medium transition-colors cursor-pointer ${
                currentUser
                  ? 'border-emerald-500/60 bg-emerald-500/10 text-emerald-300'
                  : 'border-[#00B4FF]/50 bg-[#05080F] text-slate-200 hover:text-[#00B4FF] hover:border-[#00D4FF]'
              }`}
            >
              <UserIcon className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline whitespace-nowrap">
                {currentUser ? `Orders (${customerOrders.length})` : 'Login'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setNotifOpen((v) => !v)}
              aria-label="Store notifications and deals"
              className="relative w-9 h-9 rounded-lg border border-[#00B4FF]/50 bg-[#05080F] text-slate-200 hover:text-[#00B4FF] hover:border-[#00D4FF] flex items-center justify-center transition-colors cursor-pointer"
            >
              <Bell className="w-4 h-4" />
              {hotDealItems.length > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#00A3FF] text-[#02050A] font-mono-num text-[10px] font-bold flex items-center justify-center">
                  {hotDealItems.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              aria-label={`Shopping cart with ${cartCount} items`}
              className="relative h-9 px-2.5 sm:px-3 rounded-lg border border-[#00B4FF]/70 bg-[#00A3FF]/15 hover:bg-[#00A3FF] text-[#00D4FF] hover:text-[#02050A] font-semibold text-xs sm:text-sm flex items-center gap-1.5 transition-all shadow-[0_0_12px_rgba(0,180,255,0.25)] cursor-pointer"
            >
              <ShoppingCart className="w-4 h-4" />
              <span className="font-mono-num tabular-nums">{cartCount}</span>
            </button>

            {notifOpen && (
              <div className="absolute right-0 top-11 w-72 rounded-xl bg-[#070B12] border border-[#00B4FF]/60 shadow-[0_8px_30px_rgba(0,180,255,0.25)] p-3 z-50">
                <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-800">
                  <span className="text-xs font-semibold text-white flex items-center gap-1.5">
                    <Flame className="w-3.5 h-3.5 text-[#00B4FF]" />
                    <span>Hot Deal Alerts</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setNotifOpen(false)}
                    className="text-slate-400 hover:text-white"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="space-y-2">
                  {hotDealItems.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setNotifOpen(false);
                        setDetailProduct(item);
                      }}
                      className="w-full text-left p-2 rounded-lg bg-[#0B111C] hover:bg-[#101929] border border-slate-800 flex items-center justify-between gap-2"
                    >
                      <span className="text-xs text-slate-200 truncate">{item.name}</span>
                      <span className="font-mono-num text-xs font-bold text-[#00B4FF] shrink-0">
                        {formatBDT(item.price)}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Slide-Over Hamburger Navigation Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex bg-black/80 backdrop-blur-sm">
          <div className="w-72 max-w-[85vw] h-full bg-[#05080F] border-r border-[#00B4FF]/55 flex flex-col shadow-[0_0_30px_rgba(0,180,255,0.25)]">
            <div className="h-14 px-4 border-b border-slate-800 flex items-center justify-between">
              <span className="font-display text-base font-bold text-white">
                {settings.storeName}
              </span>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close menu"
                className="w-8 h-8 rounded-lg border border-slate-800 flex items-center justify-center text-slate-300 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-5">
              <div className="space-y-1">
                <button
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    setIsCustomerAccountOpen(true);
                  }}
                  className="w-full h-10 px-3 rounded-lg text-sm text-[#00D4FF] bg-[#00A3FF]/10 border border-[#00B4FF]/35 flex items-center justify-between cursor-pointer"
                >
                  <span className="flex items-center gap-2.5 font-medium">
                    <Package className="w-4 h-4" />
                    <span>{currentUser ? 'My Orders / আমার অর্ডার' : 'Customer Login'}</span>
                  </span>
                  {currentUser && (
                    <span className="font-mono-num text-xs font-bold">
                      {customerOrders.length}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    onNavigateSection('hero-section');
                  }}
                  className="w-full h-10 px-3 rounded-lg text-sm text-slate-200 hover:bg-[#0C1424] hover:text-[#00B4FF] flex items-center gap-2.5"
                >
                  <Zap className="w-4 h-4 text-[#00B4FF]" />
                  <span>Home</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    onNavigateSection('hot-deals');
                  }}
                  className="w-full h-10 px-3 rounded-lg text-sm text-slate-200 hover:bg-[#0C1424] hover:text-[#00B4FF] flex items-center gap-2.5"
                >
                  <Flame className="w-4 h-4 text-[#00B4FF]" />
                  <span>Hot Deals</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    onShowAllShop();
                  }}
                  className="w-full h-10 px-3 rounded-lg text-sm text-slate-200 hover:bg-[#0C1424] hover:text-[#00B4FF] flex items-center gap-2.5"
                >
                  <ShoppingBag className="w-4 h-4 text-[#00B4FF]" />
                  <span>Shop All Products</span>
                </button>
                <div className="w-full h-10 px-3 rounded-lg text-sm text-slate-300 flex items-center justify-between">
                  <span className="flex items-center gap-2.5">
                    <Heart className="w-4 h-4 text-[#00B4FF]" />
                    <span>Saved Wishlist</span>
                  </span>
                  <span className="font-mono-num text-xs text-[#00B4FF]">
                    {wishlistIds.length}
                  </span>
                </div>
              </div>

              <div>
                <div className="px-3 text-xs font-semibold text-slate-400 mb-2 flex items-center gap-1.5">
                  <Grid2x2 className="w-3.5 h-3.5 text-[#00B4FF]" />
                  <span>Categories</span>
                </div>
                <div className="space-y-1">
                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        setSelectedCategoryId(cat.id);
                        setDrawerOpen(false);
                        onShowAllShop();
                      }}
                      className="w-full h-9 px-3 rounded-lg text-left text-xs text-slate-300 hover:bg-[#0C1424] hover:text-white truncate"
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-slate-800 space-y-2">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full h-10 px-3 rounded-lg border border-[#00B4FF]/50 bg-[#00A3FF]/10 text-xs font-semibold text-[#00D4FF] flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp Support</span>
              </a>
              <button
                type="button"
                onClick={handleAdminClick}
                className="w-full h-10 px-3 rounded-lg bg-[#0D131F] border border-slate-700 hover:border-[#00B4FF] text-xs font-semibold text-white flex items-center justify-center gap-2 cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4 text-[#00B4FF]" />
                <span>{isAdminAuthorized ? 'Admin Dashboard' : 'Admin Login'}</span>
              </button>
            </div>
          </div>
          <div className="flex-1" onClick={() => setDrawerOpen(false)} />
        </div>
      )}
    </>
  );
}
