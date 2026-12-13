import { Mail, MapPin, MessageCircle, Phone, ShieldCheck, Zap } from 'lucide-react';
import { useStore } from '@/src/context/StoreContext';

interface FooterProps {
  onNavigateSection: (sectionId: string) => void;
}

export function Footer({ onNavigateSection }: FooterProps) {
  const { settings, categories, setSelectedCategoryId, setActiveView, isAdminAuthorized } =
    useStore();

  const whatsappUrl = `https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(
    `Hello ${settings.storeName}, I would like to inquire about a gadget.`
  )}`;

  return (
    <footer className="border-t border-[#00B4FF]/45 bg-black pt-10 pb-20 md:pb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-slate-800/70">
          {/* Brand Column */}
          <div>
            <div className="flex items-center gap-2.5 mb-3">
              <span className="w-8 h-8 rounded-lg bg-[#00A3FF]/15 border border-[#00A3FF]/40 flex items-center justify-center text-[#00A3FF]">
                <Zap className="w-4 h-4" />
              </span>
              <span className="font-display text-lg font-bold text-white">
                {settings.storeName}
              </span>
            </div>
            <p className="text-xs font-semibold tracking-wider text-[#00A3FF] mb-3">
              {settings.tagline}
            </p>
            <p className="text-sm text-slate-400 leading-relaxed">
              Curated flagship smartwatches, ANC audio, GaN chargers, and precision workspace hardware delivered across Bangladesh.
            </p>
          </div>

          {/* Categories */}
          <div>
            <h3 className="font-display text-sm font-semibold text-white mb-4">
              Categories
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-400">
              {categories.map((cat) => (
                <li key={cat.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategoryId(cat.id);
                      setTimeout(() => onNavigateSection('shop-catalog'), 60);
                    }}
                    className="hover:text-[#00A3FF] transition-colors text-left"
                  >
                    {cat.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Quick Navigation */}
          <div>
            <h3 className="font-display text-sm font-semibold text-white mb-4">
              Quick Links
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateSection('hero-section')}
                  className="hover:text-[#00A3FF] transition-colors"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateSection('hot-deals')}
                  className="hover:text-[#00A3FF] transition-colors"
                >
                  Hot Deals
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateSection('categories-section')}
                  className="hover:text-[#00A3FF] transition-colors"
                >
                  Shop by Category
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() =>
                    setActiveView(isAdminAuthorized ? 'admin-dashboard' : 'admin-login')
                  }
                  className="inline-flex items-center gap-1.5 text-slate-300 hover:text-[#00A3FF] transition-colors"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-[#00A3FF]" />
                  <span>{isAdminAuthorized ? 'Admin Dashboard' : 'Admin Login'}</span>
                </button>
              </li>
            </ul>
          </div>

          {/* Contact Information */}
          <div>
            <h3 className="font-display text-sm font-semibold text-white mb-4">
              Contact & Support
            </h3>
            <ul className="space-y-3 text-sm text-slate-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#00A3FF] shrink-0 mt-0.5" />
                <span>{settings.storeAddress}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#00A3FF] shrink-0" />
                <span className="font-mono-num">{settings.contactPhone}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#00A3FF] shrink-0" />
                <span>{settings.contactEmail}</span>
              </li>
              <li>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 mt-1 px-4 py-2 rounded-lg bg-[#0F1725] border border-slate-700 hover:border-[#00A3FF] text-slate-200 hover:text-white text-xs font-semibold transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-[#00A3FF]" />
                  <span>Chat on WhatsApp</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>
            © {new Date().getFullYear()} {settings.storeName}. All rights reserved.
          </p>
          <p>{settings.serviceHours}</p>
        </div>
      </div>
    </footer>
  );
}
