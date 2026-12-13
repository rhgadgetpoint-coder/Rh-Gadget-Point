import React, { useState } from 'react';
import {
  Crop,
  Edit3,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useStore } from '@/src/context/StoreContext';
import { calculateDiscountPercent, formatBDT } from '@/src/data/seedData';
import { SmartImage } from '@/src/components/common/SmartImage';
import { ImageCropModal } from '@/src/components/admin/ImageCropModal';
import type { Product } from '@/src/types/store';

export function ProductsManagerPanel() {
  const { products, categories, saveProduct, deleteProduct } = useStore();
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<Product | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [cropOpen, setCropOpen] = useState(false);
  const [specsInput, setSpecsInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filtered = products.filter((p) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      p.sku.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q)
    );
  });

  const openCreateModal = () => {
    const newProd: Product = {
      id: `prod-${Date.now()}`,
      name: '',
      sku: `RH-${Math.floor(100 + Math.random() * 899)}`,
      categoryId: categories[0]?.id || '',
      price: 0,
      oldPrice: 0,
      discountPercent: 0,
      stockCount: 10,
      stockStatus: 'in_stock',
      description: '',
      specs: [],
      imageUrl: '',
      isFeatured: false,
      isHotDeal: false,
      isLatest: true,
      updatedAt: new Date().toISOString(),
    };
    setIsNew(true);
    setSpecsInput('');
    setError(null);
    setEditing(newProd);
  };

  const openEditModal = (product: Product) => {
    setIsNew(false);
    setSpecsInput(product.specs.join(', '));
    setError(null);
    setEditing({ ...product });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setError(null);

    if (editing.name.trim().length < 2) {
      setError('Product name is required.');
      return;
    }
    if (editing.price <= 0) {
      setError('Current price must be greater than 0.');
      return;
    }
    if (editing.oldPrice > 0 && editing.oldPrice < editing.price) {
      setError('Old price should be greater than or equal to current price (or 0).');
      return;
    }

    const parsedSpecs = specsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    try {
      setSaving(true);
      await saveProduct({
        ...editing,
        name: editing.name.trim(),
        sku: editing.sku.trim() || `RH-${Date.now().toString().slice(-4)}`,
        description: editing.description.trim(),
        specs: parsedSpecs,
      });
      setEditing(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save product.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteProduct(id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete product.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-white">
            Product & Price Management
          </h2>
          <p className="text-sm text-slate-400">
            Add, edit, delete products, adjust current/old prices, discounts, stock, and 1:1 product photos.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="h-10 px-4 rounded-lg bg-[#00A3FF] hover:bg-[#22B2FF] text-[#04070D] font-semibold text-sm inline-flex items-center gap-2 transition-all electric-glow whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Product</span>
        </button>
      </div>

      {/* Search Filter */}
      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search products by name or SKU..."
          className="w-full h-10 pl-10 pr-4 rounded-lg bg-[#0B0F17] border border-slate-800 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#00A3FF]"
        />
      </div>

      {/* Product Table */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-slate-800 bg-[#0B0F17] p-10 text-center">
          <p className="text-sm text-slate-300 mb-3">No products match your search.</p>
          <button
            type="button"
            onClick={openCreateModal}
            className="px-4 py-2 rounded-lg bg-[#00A3FF] text-[#04070D] text-xs font-semibold"
          >
            Create First Product
          </button>
        </div>
      ) : (
        <div className="rounded-xl border border-slate-800 bg-[#0B0F17] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-xs font-semibold text-slate-400 bg-[#070A10]">
                  <th className="py-3 px-4">Product</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4 text-right">Price</th>
                  <th className="py-3 px-4 text-right">Old Price</th>
                  <th className="py-3 px-4 text-right">Discount</th>
                  <th className="py-3 px-4 text-right">Stock</th>
                  <th className="py-3 px-4">Sections</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 text-sm">
                {filtered.map((p) => {
                  const catName =
                    categories.find((c) => c.id === p.categoryId)?.name || 'Uncategorized';
                  return (
                    <tr key={p.id} className="hover:bg-[#101622]/70 transition-colors">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3 min-w-[210px]">
                          <div className="w-11 h-11 rounded-lg overflow-hidden bg-[#06080D] border border-slate-800 shrink-0">
                            <SmartImage src={p.imageUrl} alt={p.name} />
                          </div>
                          <div className="min-w-0">
                            <div className="font-semibold text-white truncate max-w-[200px]">
                              {p.name}
                            </div>
                            <div className="font-mono-num text-xs text-slate-400">
                              {p.sku}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-slate-300 whitespace-nowrap">
                        {catName}
                      </td>
                      <td className="py-3 px-4 text-right font-mono-num font-semibold text-white tabular-nums whitespace-nowrap">
                        {formatBDT(p.price)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono-num text-slate-400 tabular-nums whitespace-nowrap">
                        {p.oldPrice > p.price ? formatBDT(p.oldPrice) : '—'}
                      </td>
                      <td className="py-3 px-4 text-right font-mono-num text-[#00A3FF] tabular-nums whitespace-nowrap">
                        {p.discountPercent > 0 ? `-${p.discountPercent}%` : '0%'}
                      </td>
                      <td className="py-3 px-4 text-right font-mono-num tabular-nums whitespace-nowrap">
                        <span
                          className={
                            p.stockCount <= 0
                              ? 'text-rose-400'
                              : p.stockCount <= 5
                                ? 'text-amber-400'
                                : 'text-sky-400'
                          }
                        >
                          {p.stockCount}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-400 whitespace-nowrap">
                        {[
                          p.isHotDeal && 'Hot Deal',
                          p.isFeatured && 'Featured',
                          p.isLatest && 'Latest',
                        ]
                          .filter(Boolean)
                          .join(' · ') || 'Standard'}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditModal(p)}
                            aria-label={`Edit ${p.name}`}
                            className="h-8 px-2.5 rounded-md border border-slate-700 hover:border-[#00A3FF] text-xs text-slate-200 inline-flex items-center gap-1"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(p.id)}
                            aria-label={`Delete ${p.name}`}
                            className="h-8 w-8 rounded-md border border-rose-500/30 hover:bg-rose-500/15 text-rose-400 inline-flex items-center justify-center"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add / Edit Product Modal */}
      {editing && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-2xl bg-[#0B0F17] border border-slate-800 shadow-2xl">
            <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between sticky top-0 bg-[#0B0F17] z-10">
              <h3 className="font-display text-lg font-bold text-white">
                {isNew ? 'Add New Product' : `Edit Product: ${editing.name}`}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="w-9 h-9 rounded-lg border border-slate-800 flex items-center justify-center text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-5">
              {error && (
                <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300">
                  {error}
                </div>
              )}

              {/* Image + Cropper Trigger */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 rounded-xl bg-[#070A10] border border-slate-800">
                <div className="w-24 h-24 rounded-xl overflow-hidden border border-slate-700 bg-[#06080D] shrink-0">
                  <SmartImage src={editing.imageUrl} alt={editing.name || 'Product'} />
                </div>
                <div className="space-y-2">
                  <div className="text-sm font-semibold text-white">
                    Product Photo (1:1 Square)
                  </div>
                  <p className="text-xs text-slate-400">
                    Upload from mobile gallery or computer, then crop, zoom, and rotate.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setCropOpen(true)}
                      className="h-9 px-3.5 rounded-lg bg-[#00A3FF] hover:bg-[#22B2FF] text-[#04070D] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Crop className="w-3.5 h-3.5" />
                      <span>{editing.imageUrl ? 'Edit / Crop Image' : 'Upload & Crop Image'}</span>
                    </button>
                    {editing.imageUrl && (
                      <button
                        type="button"
                        onClick={() => setEditing({ ...editing, imageUrl: '' })}
                        className="h-9 px-3 rounded-lg border border-rose-500/40 text-xs text-rose-300 hover:bg-rose-500/10"
                      >
                        Remove Image
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Product Name *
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
                    SKU Code
                  </label>
                  <input
                    type="text"
                    value={editing.sku}
                    onChange={(e) => setEditing({ ...editing, sku: e.target.value })}
                    className="w-full h-10 px-3.5 rounded-lg bg-[#070A10] border border-slate-700 text-sm font-mono-num text-white focus:outline-none focus:border-[#00A3FF]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Category
                  </label>
                  <select
                    value={editing.categoryId}
                    onChange={(e) =>
                      setEditing({ ...editing, categoryId: e.target.value })
                    }
                    className="w-full h-10 px-3.5 rounded-lg bg-[#070A10] border border-slate-700 text-sm text-white focus:outline-none focus:border-[#00A3FF]"
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Stock Count
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={editing.stockCount}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        stockCount: Math.max(0, parseInt(e.target.value || '0', 10)),
                      })
                    }
                    className="w-full h-10 px-3.5 rounded-lg bg-[#070A10] border border-slate-700 text-sm font-mono-num text-white focus:outline-none focus:border-[#00A3FF]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Current Price (BDT ৳) *
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={editing.price}
                    onChange={(e) => {
                      const nextPrice = Math.max(0, Number(e.target.value || 0));
                      setEditing({
                        ...editing,
                        price: nextPrice,
                        discountPercent: calculateDiscountPercent(
                          nextPrice,
                          editing.oldPrice
                        ),
                      });
                    }}
                    className="w-full h-10 px-3.5 rounded-lg bg-[#070A10] border border-slate-700 text-sm font-mono-num text-white focus:outline-none focus:border-[#00A3FF]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Old Price (BDT ৳ — auto calculates discount)
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min={0}
                      value={editing.oldPrice}
                      onChange={(e) => {
                        const nextOld = Math.max(0, Number(e.target.value || 0));
                        setEditing({
                          ...editing,
                          oldPrice: nextOld,
                          discountPercent: calculateDiscountPercent(
                            editing.price,
                            nextOld
                          ),
                        });
                      }}
                      className="flex-1 h-10 px-3.5 rounded-lg bg-[#070A10] border border-slate-700 text-sm font-mono-num text-white focus:outline-none focus:border-[#00A3FF]"
                    />
                    <span className="font-mono-num text-xs font-semibold text-[#00A3FF] w-14 text-right">
                      {calculateDiscountPercent(editing.price, editing.oldPrice)}% OFF
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Product Description
                </label>
                <textarea
                  rows={3}
                  value={editing.description}
                  onChange={(e) =>
                    setEditing({ ...editing, description: e.target.value })
                  }
                  className="w-full p-3 rounded-lg bg-[#070A10] border border-slate-700 text-sm text-white focus:outline-none focus:border-[#00A3FF]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Key Specifications (comma separated)
                </label>
                <input
                  type="text"
                  value={specsInput}
                  onChange={(e) => setSpecsInput(e.target.value)}
                  placeholder="e.g. 48dB ANC, 36h Battery, IPX5 Water Resistant"
                  className="w-full h-10 px-3.5 rounded-lg bg-[#070A10] border border-slate-700 text-sm text-white focus:outline-none focus:border-[#00A3FF]"
                />
              </div>

              {/* Placement Checkboxes */}
              <div className="flex flex-wrap gap-5 pt-1">
                <label className="inline-flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editing.isHotDeal}
                    onChange={(e) =>
                      setEditing({ ...editing, isHotDeal: e.target.checked })
                    }
                    className="accent-[#00A3FF] w-4 h-4"
                  />
                  <span>Show in Hot Deals</span>
                </label>
                <label className="inline-flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editing.isFeatured}
                    onChange={(e) =>
                      setEditing({ ...editing, isFeatured: e.target.checked })
                    }
                    className="accent-[#00A3FF] w-4 h-4"
                  />
                  <span>Show in Featured Products</span>
                </label>
                <label className="inline-flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editing.isLatest}
                    onChange={(e) =>
                      setEditing({ ...editing, isLatest: e.target.checked })
                    }
                    className="accent-[#00A3FF] w-4 h-4"
                  />
                  <span>Show in Latest Products</span>
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="h-10 px-4 rounded-lg border border-slate-700 text-sm text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="h-10 px-5 rounded-lg bg-[#00A3FF] hover:bg-[#22B2FF] text-[#04070D] font-semibold text-sm electric-glow cursor-pointer"
                >
                  {saving ? 'Saving...' : isNew ? 'Publish Product' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 1:1 Image Cropper for Products */}
      {editing && (
        <ImageCropModal
          isOpen={cropOpen}
          aspect="1:1"
          folder="products"
          itemId={editing.id}
          initialImageUrl={editing.imageUrl}
          title="Crop Product Photo (1:1)"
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
