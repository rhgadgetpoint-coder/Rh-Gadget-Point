import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  ImagePlus,
  RotateCcw,
  RotateCw,
  Trash2,
  Upload,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useStore } from '@/src/context/StoreContext';

export type CropAspect = '1:1' | '16:9';

interface ImageCropModalProps {
  isOpen: boolean;
  aspect: CropAspect;
  folder: 'products' | 'categories' | 'banners';
  itemId: string;
  initialImageUrl?: string;
  title: string;
  onClose: () => void;
  onSave: (finalUrl: string) => void;
  onDelete?: () => void;
}

export function ImageCropModal({
  isOpen,
  aspect,
  folder,
  itemId,
  initialImageUrl,
  title,
  onClose,
  onSave,
  onDelete,
}: ImageCropModalProps) {
  const { uploadImageAsset } = useStore();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);

  const [sourceUrl, setSourceUrl] = useState<string>(initialImageUrl || '');
  const [imgNatural, setImgNatural] = useState<{ w: number; h: number } | null>(null);
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0); // degrees
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [previewDataUrl, setPreviewDataUrl] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setSourceUrl(initialImageUrl || '');
    setZoom(1);
    setRotation(0);
    setOffset({ x: 0, y: 0 });
    setPreviewDataUrl(null);
    setError(null);
  }, [isOpen, initialImageUrl]);

  if (!isOpen) return null;

  const isWide = aspect === '16:9';
  const outputWidth = isWide ? 960 : 640;
  const outputHeight = isWide ? 540 : 640;

  const handleFileSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file (JPG, PNG, WEBP).');
      return;
    }
    if (file.size > 12 * 1024 * 1024) {
      setError('Image size must be under 12MB.');
      return;
    }
    setError(null);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setSourceUrl(reader.result);
        setZoom(1);
        setRotation(0);
        setOffset({ x: 0, y: 0 });
        setPreviewDataUrl(null);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const renderCroppedDataUrl = async (): Promise<string> => {
    if (!sourceUrl) throw new Error('No image selected.');
    const img = new Image();
    img.crossOrigin = 'anonymous';
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('Failed to load image for cropping.'));
      img.src = sourceUrl;
    });

    const canvas = document.createElement('canvas');
    canvas.width = outputWidth;
    canvas.height = outputHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas not supported in this browser.');

    ctx.fillStyle = '#06080D';
    ctx.fillRect(0, 0, outputWidth, outputHeight);

    const frameRect = frameRef.current?.getBoundingClientRect();
    const frameW = frameRect?.width || (isWide ? 512 : 340);
    const frameH = frameRect?.height || (isWide ? 288 : 340);

    const scaleRatioX = outputWidth / frameW;
    const scaleRatioY = outputHeight / frameH;

    // Fit image to cover frame initially
    const rad = (rotation * Math.PI) / 180;
    const cos = Math.abs(Math.cos(rad));
    const sin = Math.abs(Math.sin(rad));
    const rotatedW = img.naturalWidth * cos + img.naturalHeight * sin;
    const rotatedH = img.naturalWidth * sin + img.naturalHeight * cos;
    const coverScale = Math.max(frameW / rotatedW, frameH / rotatedH);

    ctx.save();
    ctx.translate(
      outputWidth / 2 + offset.x * scaleRatioX,
      outputHeight / 2 + offset.y * scaleRatioY
    );
    ctx.rotate(rad);
    const drawScale = coverScale * zoom * Math.max(scaleRatioX, scaleRatioY);
    ctx.scale(drawScale, drawScale);
    ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
    ctx.restore();

    return canvas.toDataURL('image/jpeg', 0.78);
  };

  const handleGeneratePreview = async () => {
    try {
      setError(null);
      const url = await renderCroppedDataUrl();
      setPreviewDataUrl(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Preview failed.');
    }
  };

  const handleConfirmSave = async () => {
    try {
      setIsSaving(true);
      setError(null);
      const croppedUrl = previewDataUrl || (await renderCroppedDataUrl());
      const uploadedUrl = await uploadImageAsset(folder, itemId, croppedUrl);
      onSave(uploadedUrl);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save image.');
    } finally {
      setIsSaving(false);
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!sourceUrl) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    setDragStart({ x: e.clientX - offset.x, y: e.clientY - offset.y });
    setPreviewDataUrl(null);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    setOffset({ x: e.clientX - dragStart.x, y: e.clientY - dragStart.y });
  };

  const handlePointerUp = () => {
    setDragging(false);
  };

  // Calculate base cover style for DOM interactive cropper
  const computeCoverScale = () => {
    if (!imgNatural || !frameRef.current) return 1;
    const rect = frameRef.current.getBoundingClientRect();
    const rad = (rotation * Math.PI) / 180;
    const cos = Math.abs(Math.cos(rad));
    const sin = Math.abs(Math.sin(rad));
    const rw = imgNatural.w * cos + imgNatural.h * sin;
    const rh = imgNatural.w * sin + imgNatural.h * cos;
    return Math.max(rect.width / rw, rect.height / rh);
  };

  const coverScale = computeCoverScale();

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-2xl bg-[#0B0F17] border border-slate-800 shadow-2xl">
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-white">{title}</h2>
            <p className="text-xs text-slate-400">
              Locked aspect ratio: <strong className="text-[#00A3FF]">{aspect}</strong> (
              {outputWidth}×{outputHeight}px)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close image editor"
            className="w-9 h-9 rounded-lg border border-slate-800 flex items-center justify-center text-slate-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {/* Hidden File Picker (supports mobile gallery & desktop files) */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileSelected}
            className="hidden"
          />

          {error && (
            <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300">
              {error}
            </div>
          )}

          {/* Cropper Stage */}
          {previewDataUrl ? (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Cropped Output Preview</span>
                <button
                  type="button"
                  onClick={() => setPreviewDataUrl(null)}
                  className="text-[#00A3FF] hover:underline"
                >
                  Back to Crop Editor
                </button>
              </div>
              <div
                className={`mx-auto overflow-hidden rounded-xl border border-[#00A3FF]/50 bg-[#06080D] ${
                  isWide ? 'w-full aspect-video' : 'w-full max-w-[340px] aspect-square'
                }`}
              >
                <img
                  src={previewDataUrl}
                  alt="Cropped preview"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          ) : sourceUrl ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Drag image to reposition inside the {aspect} frame</span>
                <button
                  type="button"
                  onClick={() => {
                    setZoom(1);
                    setRotation(0);
                    setOffset({ x: 0, y: 0 });
                  }}
                  className="text-[#00A3FF] hover:underline"
                >
                  Reset Framing
                </button>
              </div>

              <div
                ref={frameRef}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                className={`relative mx-auto overflow-hidden rounded-xl border-2 border-[#00A3FF] bg-[#06080D] select-none touch-none cursor-grab active:cursor-grabbing ${
                  isWide ? 'w-full aspect-video' : 'w-full max-w-[340px] aspect-square'
                }`}
              >
                <img
                  src={sourceUrl}
                  alt="Crop source"
                  draggable={false}
                  onLoad={(e) =>
                    setImgNatural({
                      w: e.currentTarget.naturalWidth,
                      h: e.currentTarget.naturalHeight,
                    })
                  }
                  style={{
                    transform: `translate(-50%, -50%) translate(${offset.x}px, ${offset.y}px) rotate(${rotation}deg) scale(${
                      coverScale * zoom
                    })`,
                  }}
                  className="absolute top-1/2 left-1/2 max-w-none origin-center pointer-events-none"
                />

                {/* Rule-of-thirds grid overlay */}
                <div className="absolute inset-0 pointer-events-none grid grid-cols-3 grid-rows-3">
                  {Array.from({ length: 9 }).map((_, idx) => (
                    <div key={idx} className="border border-white/10" />
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full py-14 rounded-xl border-2 border-dashed border-slate-700 hover:border-[#00A3FF] bg-[#070A10] flex flex-col items-center justify-center gap-2.5 text-slate-300 transition-colors cursor-pointer"
            >
              <Upload className="w-8 h-8 text-[#00A3FF]" />
              <span className="text-sm font-semibold text-white">
                Select Image from Gallery or Computer
              </span>
              <span className="text-xs text-slate-400">
                Supports JPG, PNG, WEBP · Recommended {aspect} framing
              </span>
            </button>
          )}

          {/* Editor Controls */}
          {sourceUrl && (
            <div className="rounded-xl bg-[#070A10] border border-slate-800 p-4 space-y-4">
              {/* Zoom Slider */}
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setZoom((z) => Math.max(1, Number((z - 0.15).toFixed(2))));
                    setPreviewDataUrl(null);
                  }}
                  aria-label="Zoom out"
                  className="w-8 h-8 rounded-lg border border-slate-700 flex items-center justify-center text-slate-300 hover:text-white"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <input
                  type="range"
                  min={1}
                  max={3}
                  step={0.05}
                  value={zoom}
                  onChange={(e) => {
                    setZoom(parseFloat(e.target.value));
                    setPreviewDataUrl(null);
                  }}
                  aria-label="Zoom level"
                  className="flex-1 accent-[#00A3FF]"
                />
                <button
                  type="button"
                  onClick={() => {
                    setZoom((z) => Math.min(3, Number((z + 0.15).toFixed(2))));
                    setPreviewDataUrl(null);
                  }}
                  aria-label="Zoom in"
                  className="w-8 h-8 rounded-lg border border-slate-700 flex items-center justify-center text-slate-300 hover:text-white"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                <span className="font-mono-num text-xs text-slate-300 w-12 text-right">
                  {zoom.toFixed(2)}×
                </span>
              </div>

              {/* Rotate + Replace + Preview + Delete */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setRotation((r) => (r - 90) % 360);
                      setPreviewDataUrl(null);
                    }}
                    className="h-9 px-3 rounded-lg border border-slate-700 bg-[#0D131F] text-xs text-slate-200 hover:border-[#00A3FF] inline-flex items-center gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Rotate -90°</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRotation((r) => (r + 90) % 360);
                      setPreviewDataUrl(null);
                    }}
                    className="h-9 px-3 rounded-lg border border-slate-700 bg-[#0D131F] text-xs text-slate-200 hover:border-[#00A3FF] inline-flex items-center gap-1.5"
                  >
                    <RotateCw className="w-3.5 h-3.5" />
                    <span>Rotate +90°</span>
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="h-9 px-3 rounded-lg border border-slate-700 bg-[#0D131F] text-xs text-slate-200 hover:border-[#00A3FF] inline-flex items-center gap-1.5"
                  >
                    <ImagePlus className="w-3.5 h-3.5" />
                    <span>Replace</span>
                  </button>

                  {!previewDataUrl && (
                    <button
                      type="button"
                      onClick={handleGeneratePreview}
                      className="h-9 px-3 rounded-lg border border-[#00A3FF]/50 bg-[#00A3FF]/10 text-xs font-medium text-[#00A3FF] hover:bg-[#00A3FF]/20"
                    >
                      Preview Crop
                    </button>
                  )}

                  {onDelete && (
                    <button
                      type="button"
                      onClick={() => {
                        onDelete();
                        onClose();
                      }}
                      className="h-9 px-3 rounded-lg border border-rose-500/40 bg-rose-500/10 text-xs text-rose-300 hover:bg-rose-500/20 inline-flex items-center gap-1.5"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Footer Save / Cancel */}
          <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="h-10 px-4 rounded-lg border border-slate-700 text-sm text-slate-300 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={!sourceUrl || isSaving}
              onClick={handleConfirmSave}
              className="h-10 px-5 rounded-lg bg-[#00A3FF] hover:bg-[#22B2FF] disabled:opacity-50 disabled:cursor-not-allowed text-[#04070D] font-semibold text-sm inline-flex items-center gap-2 electric-glow cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>{isSaving ? 'Saving Image...' : 'Apply & Save Image'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
