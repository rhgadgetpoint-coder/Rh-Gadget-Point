import React, { useState } from 'react';
import { Crop, Edit3, Plus, Trash2, X } from 'lucide-react';
import { useStore } from '@/src/context/StoreContext';
import { SmartImage } from '@/src/components/common/SmartImage';
import { ImageCropModal } from '@/src/components/admin/ImageCropModal';
import type { Banner, Category } from '@/src/types/store';

export function CategoriesManagerPanel() {
  const { categories, products, saveCategory, deleteCategory } = useStore();
  const [editing, setEditing] = useState<Category | null>(null);
  const [cropOpen, setCropOpen] = useState(false);

  const openNew = () => {
    setEditing({
      id: `cat-${Date.now()}`,
      name: '',
      slug: '',
      description: '',
      imageUrl: '',
      displayOrder: categories.length + 1,
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.name.trim()) return;
    const slug =
      editing.slug.trim() ||
      editing.name
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-');
    await saveCategory({ ...editing, name: editing.name.trim(), slug });
    setEditing(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-white">
            Category Management
          </h2>
          <p className="text-sm text-slate-400">
            Add, edit, or delete gadget categories and update their 1:1 square cover images.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="h-10 px-4 rounded-lg bg-[#00A3FF] hover:bg-[#22B2FF] text-[#04070D] font-semibold text-sm inline-flex items-center gap-2 electric-glow shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Category</span>
        </button>
      </div>

      {categories.length === 0 ? (
        <div className="rounded-xl border border-slate-800 bg-[#0B0F17] p-10 text-center text-sm text-slate-400">
          No categories yet. Add your first product category.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {categories.map((cat) => {
            const count = products.filter((p) => p.categoryId === cat.id).length;
            return (
              <div
                key={cat.id}
                className="rounded-xl bg-[#0B0F17] border border-slate-800 overflow-hidden flex flex-col"
              >
                <div className="aspect-square w-full bg-[#070A10] overflow-hidden">
                  <SmartImage src={cat.imageUrl} alt={cat.name} />
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-base font-semibold text-white">
                        {cat.name}
                      </h3>
                      <span className="font-mono-num text-xs text-[#00A3FF]">
                        {count} items
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-1 line-clamp-2">
                      {cat.description}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 pt-2 border-t border-slate-800/70">
                    <button
                      type="button"
                      onClick={() => setEditing({ ...cat })}
                      className="flex-1 h-9 rounded-lg border border-slate-700 hover:border-[#00A3FF] text-xs font-medium text-slate-200 inline-flex items-center justify-center gap-1.5"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit & Image</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteCategory(cat.id)}
                      aria-label={`Delete ${cat.name}`}
                      className="w-9 h-9 rounded-lg border border-rose-500/35 text-rose-400 hover:bg-rose-500/15 inline-flex items-center justify-center"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {editing && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg rounded-2xl bg-[#0B0F17] border border-slate-800 shadow-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-white">
                Category Editor
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="w-8 h-8 rounded-lg border border-slate-800 flex items-center justify-center text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-5 space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-20 h-20 rounded-xl overflow-hidden border border-slate-700 bg-[#06080D] shrink-0">
                  <SmartImage src={editing.imageUrl} alt={editing.name || 'Category'} />
                </div>
                <button
                  type="button"
                  onClick={() => setCropOpen(true)}
                  className="h-9 px-3.5 rounded-lg bg-[#00A3FF] text-[#04070D] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Crop className="w-3.5 h-3.5" />
                  <span>Upload & Crop (1:1)</span>
                </button>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Category Name *
                </label>
                <input
                  type="text"
                  required
                  value={editing.name}
                  onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                  className="w-full h-10 px-3.5 rounded-lg bg-[#070A10] border border-slate-700 text-sm text-white focus:outline-none focus:border-[#00A3FF]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Description
                </label>
                <input
                  type="text"
                  value={editing.description}
                  onChange={(e) =>
                    setEditing({ ...editing, description: e.target.value })
                  }
                  className="w-full h-10 px-3.5 rounded-lg bg-[#070A10] border border-slate-700 text-sm text-white focus:outline-none focus:border-[#00A3FF]"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="h-10 px-4 rounded-lg border border-slate-700 text-sm text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-10 px-5 rounded-lg bg-[#00A3FF] text-[#04070D] text-sm font-semibold cursor-pointer"
                >
                  Save Category
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {editing && (
        <ImageCropModal
          isOpen={cropOpen}
          aspect="1:1"
          folder="categories"
          itemId={editing.id}
          initialImageUrl={editing.imageUrl}
          title="Crop Category Image (1:1)"
          onClose={() => setCropOpen(false)}
          onSave={(url) => setEditing((prev) => (prev ? { ...prev, imageUrl: url } : null))}
          onDelete={() =>
            setEditing((prev) => (prev ? { ...prev, imageUrl: '' } : null))
          }
        />
      )}
    </div>
  );
}

export function BannersManagerPanel() {
  const { banners, categories, saveBanner, deleteBanner } = useStore();
  const [editing, setEditing] = useState<Banner | null>(null);
  const [cropOpen, setCropOpen] = useState(false);

  const openNew = () => {
    setEditing({
      id: `ban-${Date.now()}`,
      title: '',
      subtitle: '',
      ctaText: 'Shop Now',
      targetCategory: 'all',
      imageUrl: '',
      isActive: true,
      displayOrder: banners.length + 1,
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.title.trim()) return;
    await saveBanner({ ...editing, title: editing.title.trim() });
    setEditing(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-white">
            Homepage Banner Management
          </h2>
          <p className="text-sm text-slate-400">
            Manage promotional hero slider banners with exact 16:9 widescreen image cropping.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="h-10 px-4 rounded-lg bg-[#00A3FF] hover:bg-[#22B2FF] text-[#04070D] font-semibold text-sm inline-flex items-center gap-2 electric-glow shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Banner</span>
        </button>
      </div>

      <div className="space-y-4">
        {banners.map((banner) => (
          <div
            key={banner.id}
            className="rounded-xl bg-[#0B0F17] border border-slate-800 overflow-hidden grid grid-cols-1 md:grid-cols-5"
          >
            <div className="md:col-span-2 aspect-video bg-[#070A10]">
              <SmartImage
                src={banner.imageUrl}
                alt={banner.title}
                aspectClass="aspect-video"
              />
            </div>
            <div className="md:col-span-3 p-5 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between gap-3 mb-1">
                  <span
                    className={`text-xs font-semibold ${
                      banner.isActive ? 'text-sky-400' : 'text-slate-500'
                    }`}
                  >
                    {banner.isActive ? 'Active on Homepage' : 'Hidden'}
                  </span>
                  <span className="font-mono-num text-xs text-slate-500">
                    Slide #{banner.displayOrder}
                  </span>
                </div>
                <h3 className="font-display text-lg font-bold text-white">
                  {banner.title}
                </h3>
                <p className="text-xs text-slate-400 mt-1">{banner.subtitle}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-slate-800/80">
                <button
                  type="button"
                  onClick={() => setEditing({ ...banner })}
                  className="h-9 px-3.5 rounded-lg border border-slate-700 hover:border-[#00A3FF] text-xs font-medium text-slate-200 inline-flex items-center gap-1.5"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit & Crop 16:9</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    saveBanner({ ...banner, isActive: !banner.isActive })
                  }
                  className="h-9 px-3.5 rounded-lg border border-slate-700 text-xs text-slate-300 hover:text-white"
                >
                  {banner.isActive ? 'Hide Slide' : 'Activate Slide'}
                </button>
                <button
                  type="button"
                  onClick={() => deleteBanner(banner.id)}
                  className="h-9 px-3 rounded-lg border border-rose-500/35 text-xs text-rose-400 hover:bg-rose-500/15 inline-flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-xl rounded-2xl bg-[#0B0F17] border border-slate-800 shadow-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-white">
                Homepage Banner Editor
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="w-8 h-8 rounded-lg border border-slate-800 flex items-center justify-center text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-5 space-y-4">
              <div className="space-y-2">
                <div className="aspect-video w-full rounded-xl overflow-hidden border border-slate-700 bg-[#06080D]">
                  <SmartImage
                    src={editing.imageUrl}
                    alt={editing.title || 'Banner'}
                    aspectClass="aspect-video"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setCropOpen(true)}
                  className="h-9 px-3.5 rounded-lg bg-[#00A3FF] text-[#04070D] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Crop className="w-3.5 h-3.5" />
                  <span>Upload & Crop Banner (16:9)</span>
                </button>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Banner Headline *
                </label>
                <input
                  type="text"
                  required
                  value={editing.title}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  className="w-full h-10 px-3.5 rounded-lg bg-[#070A10] border border-slate-700 text-sm text-white focus:outline-none focus:border-[#00A3FF]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Subtitle
                </label>
                <input
                  type="text"
                  value={editing.subtitle}
                  onChange={(e) =>
                    setEditing({ ...editing, subtitle: e.target.value })
                  }
                  className="w-full h-10 px-3.5 rounded-lg bg-[#070A10] border border-slate-700 text-sm text-white focus:outline-none focus:border-[#00A3FF]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Button Text
                  </label>
                  <input
                    type="text"
                    value={editing.ctaText}
                    onChange={(e) =>
                      setEditing({ ...editing, ctaText: e.target.value })
                    }
                    className="w-full h-10 px-3.5 rounded-lg bg-[#070A10] border border-slate-700 text-sm text-white focus:outline-none focus:border-[#00A3FF]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Target Category
                  </label>
                  <select
                    value={editing.targetCategory}
                    onChange={(e) =>
                      setEditing({ ...editing, targetCategory: e.target.value })
                    }
                    className="w-full h-10 px-3.5 rounded-lg bg-[#070A10] border border-slate-700 text-sm text-white focus:outline-none focus:border-[#00A3FF]"
                  >
                    <option value="all">All Products</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="h-10 px-4 rounded-lg border border-slate-700 text-sm text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-10 px-5 rounded-lg bg-[#00A3FF] text-[#04070D] text-sm font-semibold cursor-pointer"
                >
                  Save Banner
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {editing && (
        <ImageCropModal
          isOpen={cropOpen}
          aspect="16:9"
          folder="banners"
          itemId={editing.id}
          initialImageUrl={editing.imageUrl}
          title="Crop Homepage Banner (16:9)"
          onClose={() => setCropOpen(false)}
          onSave={(url) => setEditing((prev) => (prev ? { ...prev, imageUrl: url } : null))}
          onDelete={() =>
            setEditing((prev) => (prev ? { ...prev, imageUrl: '' } : null))
          }
        />
      )}
    </div>
  );
}
