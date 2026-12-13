import { useState } from 'react';
import {
  CheckCircle2,
  ClipboardList,
  Database,
  ExternalLink,
  FolderTree,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageCircle,
  MonitorPlay,
  Package,
  Settings,
  UploadCloud,
  X,
  Zap,
} from 'lucide-react';
import { useStore } from '@/src/context/StoreContext';
import { formatBDT } from '@/src/data/seedData';
import { ProductsManagerPanel } from '@/src/components/admin/ProductsManagerPanel';
import { OrdersManagerPanel } from '@/src/components/admin/OrdersManagerPanel';
import {
  BannersManagerPanel,
  CategoriesManagerPanel,
} from '@/src/components/admin/CategoriesAndBannersPanel';
import { ImagesManagerPanel } from '@/src/components/admin/ImagesManagerPanel';
import {
  StoreSettingsPanel,
  WhatsAppSettingsPanel,
} from '@/src/components/admin/SettingsPanels';
import { FirebaseGuidePanel } from '@/src/components/admin/FirebaseGuidePanel';
import type { AdminTab } from '@/src/types/store';

const NAV_ITEMS: { id: AdminTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Dashboard Overview', icon: LayoutDashboard },
  { id: 'orders', label: 'Order Management', icon: ClipboardList },
  { id: 'products', label: 'Product Management', icon: Package },
  { id: 'categories', label: 'Category Management', icon: FolderTree },
  { id: 'banners', label: 'Homepage Banners', icon: MonitorPlay },
  { id: 'images', label: 'Image Management', icon: ImageIcon },
  { id: 'whatsapp', label: 'WhatsApp Settings', icon: MessageCircle },
  { id: 'settings', label: 'Store Settings', icon: Settings },
  { id: 'firebase-guide', label: 'Firebase Status', icon: Database },
];

export function AdminDashboardView() {
  const {
    adminTab,
    setAdminTab,
    setActiveView,
    logoutAdmin,
    needsFirestoreSeed,
    seedInitialCatalogToFirestore,
    products,
    categories,
    banners,
    settings,
    adminOrders,
    firebaseUser,
  } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [seedMessage, setSeedMessage] = useState<string | null>(null);

  const pendingOrderCount = adminOrders.filter((o) => o.status === 'pending').length;
  const hotDealCount = products.filter((p) => p.isHotDeal).length;

  const selectTab = (tab: AdminTab) => {
    setAdminTab(tab);
    setMobileMenuOpen(false);
  };

  const handleSeedCatalog = async () => {
    try {
      setSeeding(true);
      setSeedMessage(null);
      await seedInitialCatalogToFirestore();
      setSeedMessage('Initial catalog & settings saved to Cloud Firestore.');
    } catch (err) {
      setSeedMessage(
        err instanceof Error ? err.message : 'Failed to publish initial catalog.'
      );
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#04060A] text-slate-100 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col border-r border-slate-800 bg-[#070A11]">
        <div className="h-16 px-5 border-b border-slate-800 flex items-center gap-2.5">
          <span className="w-8 h-8 rounded-lg bg-[#00A3FF]/15 border border-[#00A3FF]/40 flex items-center justify-center text-[#00A3FF]">
            <Zap className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <div className="font-display text-sm font-bold text-white truncate">
              {settings.storeName}
            </div>
            <div className="text-[11px] text-slate-400">Admin Console</div>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = adminTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => selectTab(item.id)}
                className={`w-full h-10 px-3 rounded-lg text-sm font-medium flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#00A3FF]/15 text-[#00A3FF] border border-[#00A3FF]/30'
                    : 'text-slate-300 hover:bg-[#0F1522] hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.id === 'orders' && pendingOrderCount > 0 && (
                  <span className="font-mono-num text-[11px] font-bold px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300">
                    {pendingOrderCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-slate-800 space-y-1.5">
          <button
            type="button"
            onClick={() => setActiveView('storefront')}
            className="w-full h-9 px-3 rounded-lg border border-slate-700 hover:border-[#00A3FF] text-xs font-medium text-slate-200 flex items-center justify-center gap-2 cursor-pointer"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>View Storefront</span>
          </button>
          <button
            type="button"
            onClick={logoutAdmin}
            className="w-full h-9 px-3 rounded-lg border border-rose-500/30 hover:bg-rose-500/15 text-xs font-medium text-rose-300 flex items-center justify-center gap-2 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 px-4 sm:px-6 border-b border-slate-800 bg-[#070A11]/95 backdrop-blur-md flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle admin menu"
              className="lg:hidden w-9 h-9 rounded-lg border border-slate-800 flex items-center justify-center text-slate-300"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
            <div className="text-sm text-slate-400 truncate">
              <span>Admin</span>
              <span className="mx-2">/</span>
              <span className="text-white font-semibold">
                {NAV_ITEMS.find((i) => i.id === adminTab)?.label}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden sm:inline text-xs text-emerald-400">
              {firebaseUser?.email}
            </span>
            <button
              type="button"
              onClick={() => setActiveView('storefront')}
              className="h-9 px-3 rounded-lg border border-slate-700 hover:border-[#00A3FF] text-xs font-medium text-slate-200 whitespace-nowrap"
            >
              Public Store
            </button>
          </div>
        </header>

        {mobileMenuOpen && (
          <div className="lg:hidden border-b border-slate-800 bg-[#0B0F17] p-3 space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectTab(item.id)}
                  className={`w-full h-10 px-3 rounded-lg text-sm font-medium flex items-center justify-between ${
                    adminTab === item.id
                      ? 'bg-[#00A3FF]/15 text-[#00A3FF]'
                      : 'text-slate-300'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </span>
                  {item.id === 'orders' && pendingOrderCount > 0 && (
                    <span className="font-mono-num text-xs font-bold text-amber-300">
                      {pendingOrderCount}
                    </span>
                  )}
                </button>
              );
            })}
            <button
              type="button"
              onClick={logoutAdmin}
              className="w-full h-10 px-3 rounded-lg text-sm font-medium text-rose-400 flex items-center gap-2.5"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          </div>
        )}

        {needsFirestoreSeed && (
          <div className="px-4 sm:px-6 pt-4">
            <div className="rounded-xl border border-[#00B4FF]/45 bg-[#00A3FF]/10 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-200">
              <div className="flex items-center gap-2.5">
                <UploadCloud className="w-5 h-5 text-[#00B4FF] shrink-0" />
                <span>
                  Your Cloud Firestore database is empty. Publish the starter catalog, 6 categories, banners, and WhatsApp settings to Firestore now.
                </span>
              </div>
              <button
                type="button"
                disabled={seeding}
                onClick={handleSeedCatalog}
                className="h-9 px-4 rounded-lg bg-[#00A3FF] hover:bg-[#22B2FF] text-[#04070D] font-semibold whitespace-nowrap shrink-0 cursor-pointer"
              >
                {seeding ? 'Publishing...' : 'Publish Starter Catalog to Firestore'}
              </button>
            </div>
          </div>
        )}

        {seedMessage && (
          <div className="px-4 sm:px-6 pt-3">
            <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-200 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{seedMessage}</span>
            </div>
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          {adminTab === 'overview' && (
            <div className="space-y-8">
              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
                  Dashboard Overview
                </h1>
                <p className="text-sm text-slate-400 mt-1">
                  Control customer orders (Pending / Confirmed), products, pricing, banners, and WhatsApp routing.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <button
                  type="button"
                  onClick={() => selectTab('orders')}
                  className="text-left rounded-xl bg-[#0B0F17] border border-slate-800 hover:border-[#00A3FF]/60 p-5 transition-colors cursor-pointer"
                >
                  <div className="text-xs text-slate-400">Pending Orders</div>
                  <div className="font-mono-num text-3xl font-bold text-amber-400 mt-1">
                    {pendingOrderCount}
                  </div>
                  <div className="text-xs text-[#00A3FF] mt-2">
                    {adminOrders.length} total orders → Manage
                  </div>
                </button>

                <div className="rounded-xl bg-[#0B0F17] border border-slate-800 p-5">
                  <div className="text-xs text-slate-400">Total Products</div>
                  <div className="font-mono-num text-3xl font-bold text-white mt-1">
                    {products.length}
                  </div>
                  <div className="text-xs text-[#00A3FF] mt-2">
                    {hotDealCount} active hot deals
                  </div>
                </div>

                <div className="rounded-xl bg-[#0B0F17] border border-slate-800 p-5">
                  <div className="text-xs text-slate-400">Categories</div>
                  <div className="font-mono-num text-3xl font-bold text-white mt-1">
                    {categories.length}
                  </div>
                  <div className="text-xs text-slate-400 mt-2">
                    {banners.filter((b) => b.isActive).length} active banners
                  </div>
                </div>

                <div className="rounded-xl bg-[#0B0F17] border border-slate-800 p-5">
                  <div className="text-xs text-slate-400">WhatsApp Order Line</div>
                  <div className="font-mono-num text-lg font-bold text-[#00A3FF] mt-2 truncate">
                    {settings.whatsappNumber}
                  </div>
                  <button
                    type="button"
                    onClick={() => selectTab('whatsapp')}
                    className="text-xs text-slate-300 hover:text-white underline mt-2"
                  >
                    Change Number
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <button
                  type="button"
                  onClick={() => selectTab('orders')}
                  className="text-left rounded-xl bg-[#0B0F17] border border-slate-800 hover:border-[#00A3FF]/60 p-5 transition-colors cursor-pointer"
                >
                  <ClipboardList className="w-5 h-5 text-[#00A3FF] mb-2.5" />
                  <div className="font-display text-base font-semibold text-white">
                    Confirm / Pending Orders
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    Confirm customer orders, switch back to Pending, or update delivery status.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => selectTab('products')}
                  className="text-left rounded-xl bg-[#0B0F17] border border-slate-800 hover:border-[#00A3FF]/60 p-5 transition-colors cursor-pointer"
                >
                  <Package className="w-5 h-5 text-[#00A3FF] mb-2.5" />
                  <div className="font-display text-base font-semibold text-white">
                    Manage Products & Prices
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    Add gadgets, update BDT prices, old prices, discounts, and stock levels.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => selectTab('images')}
                  className="text-left rounded-xl bg-[#0B0F17] border border-slate-800 hover:border-[#00A3FF]/60 p-5 transition-colors cursor-pointer"
                >
                  <ImageIcon className="w-5 h-5 text-[#00A3FF] mb-2.5" />
                  <div className="font-display text-base font-semibold text-white">
                    Crop & Replace All Images
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    Manage every photo across banners (16:9), products (1:1), and categories (1:1).
                  </p>
                </button>
              </div>

              <div className="rounded-xl bg-[#0B0F17] border border-slate-800 overflow-hidden">
                <div className="px-5 py-3.5 border-b border-slate-800 flex items-center justify-between">
                  <h2 className="font-display text-sm font-semibold text-white">
                    Catalog Price & Stock Snapshot
                  </h2>
                  <button
                    type="button"
                    onClick={() => selectTab('products')}
                    className="text-xs text-[#00A3FF] hover:underline"
                  >
                    Open Full Manager
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-400 bg-[#070A10]">
                        <th className="py-2.5 px-4">Product</th>
                        <th className="py-2.5 px-4 text-right">Current Price</th>
                        <th className="py-2.5 px-4 text-right">Discount</th>
                        <th className="py-2.5 px-4 text-right">Stock</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/70">
                      {products.slice(0, 5).map((p) => (
                        <tr key={p.id}>
                          <td className="py-2.5 px-4 font-medium text-white">{p.name}</td>
                          <td className="py-2.5 px-4 text-right font-mono-num text-white">
                            {formatBDT(p.price)}
                          </td>
                          <td className="py-2.5 px-4 text-right font-mono-num text-[#00A3FF]">
                            {p.discountPercent > 0 ? `-${p.discountPercent}%` : '—'}
                          </td>
                          <td className="py-2.5 px-4 text-right font-mono-num text-slate-300">
                            {p.stockCount}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {adminTab === 'orders' && <OrdersManagerPanel />}
          {adminTab === 'products' && <ProductsManagerPanel />}
          {adminTab === 'categories' && <CategoriesManagerPanel />}
          {adminTab === 'banners' && <BannersManagerPanel />}
          {adminTab === 'images' && <ImagesManagerPanel />}
          {adminTab === 'whatsapp' && <WhatsAppSettingsPanel />}
          {adminTab === 'settings' && <StoreSettingsPanel />}
          {adminTab === 'firebase-guide' && <FirebaseGuidePanel />}
        </main>
      </div>
    </div>
  );
}
