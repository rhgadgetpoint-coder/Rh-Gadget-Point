import { useState } from 'react';
import { Crop, Trash2 } from 'lucide-react';
import { useStore } from '@/src/context/StoreContext';
import { SmartImage } from '@/src/components/common/SmartImage';
import { ImageCropModal, type CropAspect } from '@/src/components/admin/ImageCropModal';

interface ActiveAssetTarget {
  type: 'banner' | 'product' | 'category';
  id: string;
  title: string;
  aspect: CropAspect;
  imageUrl: string;
}

export function ImagesManagerPanel() {
  const {
    banners,
    products,
    categories,
    saveBanner,
    saveProduct,
    saveCategory,
  } = useStore();

  const [target, setTarget] = useState<ActiveAssetTarget | null>(null);

  const handleSaveAsset = async (newUrl: string) => {
    if (!target) return;
    if (target.type === 'banner') {
      const b = banners.find((item) => item.id === target.id);
      if (b) await saveBanner({ ...b, imageUrl: newUrl });
    } else if (target.type === 'product') {
      const p = products.find((item) => item.id === target.id);
      if (p) await saveProduct({ ...p, imageUrl: newUrl });
    } else if (target.type === 'category') {
      const c = categories.find((item) => item.id === target.id);
      if (c) await saveCategory({ ...c, imageUrl: newUrl });
    }
  };

  const handleDeleteAsset = async (item: ActiveAssetTarget) => {
    if (item.type === 'banner') {
      const b = banners.find((x) => x.id === item.id);
      if (b) await saveBanner({ ...b, imageUrl: '' });
    } else if (item.type === 'product') {
      const p = products.find((x) => x.id === item.id);
      if (p) await saveProduct({ ...p, imageUrl: '' });
    } else if (item.type === 'category') {
      const c = categories.find((x) => x.id === item.id);
      if (c) await saveCategory({ ...c, imageUrl: '' });
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-2xl font-bold text-white">
          Homepage & Store Image Management
        </h2>
        <p className="text-sm text-slate-400 mt-1">
          Centralized visual control for every banner (16:9), category (1:1), and product image (1:1) on your storefront.
        </p>
      </div>

      {/* Banners (16:9) */}
      <section className="space-y-3">
        <h3 className="font-display text-base font-semibold text-white">
          Homepage Hero Banners (16:9)
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {banners.map((b) => (
            <div
              key={b.id}
              className="rounded-xl bg-[#0B0F17] border border-slate-800 overflow-hidden"
            >
              <div className="aspect-video bg-[#070A10]">
                <SmartImage src={b.imageUrl} alt={b.title} aspectClass="aspect-video" />
              </div>
              <div className="p-3.5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-white truncate">{b.title}</div>
                  <div className="text-xs text-slate-400">Hero Slider · 16:9</div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      setTarget({
                        type: 'banner',
                        id: b.id,
                        title: `Banner: ${b.title}`,
                        aspect: '16:9',
                        imageUrl: b.imageUrl,
                      })
                    }
                    className="h-8 px-3 rounded-lg bg-[#00A3FF] text-[#04070D] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Crop className="w-3.5 h-3.5" />
                    <span>Replace / Crop</span>
                  </button>
                  {b.imageUrl && (
                    <button
                      type="button"
                      onClick={() =>
                        handleDeleteAsset({
                          type: 'banner',
                          id: b.id,
                          title: b.title,
                          aspect: '16:9',
                          imageUrl: b.imageUrl,
                        })
                      }
                      aria-label={`Remove image for ${b.title}`}
                      className="w-8 h-8 rounded-lg border border-rose-500/35 text-rose-400 flex items-center justify-center"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Categories (1:1) */}
      <section className="space-y-3">
        <h3 className="font-display text-base font-semibold text-white">
          Category Cover Images (1:1)
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {categories.map((c) => (
            <div
              key={c.id}
              className="rounded-xl bg-[#0B0F17] border border-slate-800 overflow-hidden"
            >
              <div className="aspect-square bg-[#070A10]">
                <SmartImage src={c.imageUrl} alt={c.name} />
              </div>
              <div className="p-3 space-y-2">
                <div className="text-xs font-semibold text-white truncate">{c.name}</div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      setTarget({
                        type: 'category',
                        id: c.id,
                        title: `Category: ${c.name}`,
                        aspect: '1:1',
                        imageUrl: c.imageUrl,
                      })
                    }
                    className="flex-1 h-8 rounded-md bg-[#00A3FF] text-[#04070D] text-xs font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Crop className="w-3 h-3" />
                    <span>Crop</span>
                  </button>
                  {c.imageUrl && (
                    <button
                      type="button"
                      onClick={() =>
                        handleDeleteAsset({
                          type: 'category',
                          id: c.id,
                          title: c.name,
                          aspect: '1:1',
                          imageUrl: c.imageUrl,
                        })
                      }
                      className="w-8 h-8 rounded-md border border-rose-500/35 text-rose-400 flex items-center justify-center"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Products (1:1) */}
      <section className="space-y-3">
        <h3 className="font-display text-base font-semibold text-white">
          Product Images (1:1)
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {products.map((p) => (
            <div
              key={p.id}
              className="rounded-xl bg-[#0B0F17] border border-slate-800 overflow-hidden"
            >
              <div className="aspect-square bg-[#070A10]">
                <SmartImage src={p.imageUrl} alt={p.name} />
              </div>
              <div className="p-3 space-y-2">
                <div className="text-xs font-semibold text-white truncate">{p.name}</div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      setTarget({
                        type: 'product',
                        id: p.id,
                        title: `Product: ${p.name}`,
                        aspect: '1:1',
                        imageUrl: p.imageUrl,
                      })
                    }
                    className="flex-1 h-8 rounded-md bg-[#00A3FF] text-[#04070D] text-xs font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Crop className="w-3 h-3" />
                    <span>Crop</span>
                  </button>
                  {p.imageUrl && (
                    <button
                      type="button"
                      onClick={() =>
                        handleDeleteAsset({
                          type: 'product',
                          id: p.id,
                          title: p.name,
                          aspect: '1:1',
                          imageUrl: p.imageUrl,
                        })
                      }
                      className="w-8 h-8 rounded-md border border-rose-500/35 text-rose-400 flex items-center justify-center"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {target && (
        <ImageCropModal
          isOpen={true}
          aspect={target.aspect}
          folder={
            target.type === 'banner'
              ? 'banners'
              : target.type === 'category'
                ? 'categories'
                : 'products'
          }
          itemId={target.id}
          initialImageUrl={target.imageUrl}
          title={target.title}
          onClose={() => setTarget(null)}
          onSave={handleSaveAsset}
          onDelete={() => handleDeleteAsset(target)}
        />
      )}
    </div>
  );
}
