import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Check,
  Clock,
  Copy,
  ExternalLink,
  Home,
  LogIn,
  Mail,
  MapPin,
  MessageCircle,
  Minus,
  Navigation,
  Phone,
  Plus,
  ShoppingBag,
  User,
  X,
} from 'lucide-react';
import { useStore } from '@/src/context/StoreContext';
import {
  BD_DISTRICTS,
  formatBDT,
  getThanasForDistrict,
  validateBangladeshPhone,
} from '@/src/data/seedData';
import { SmartImage } from '@/src/components/common/SmartImage';
import type { Order } from '@/src/types/store';

interface FieldErrors {
  customerName?: string;
  mobileNumber?: string;
  district?: string;
  area?: string;
  fullAddress?: string;
  email?: string;
  auth?: string;
}

export function CheckoutModal() {
  const {
    checkoutPayload,
    closeCheckout,
    settings,
    currentUser,
    loginCustomer,
    submitOrder,
    setIsCustomerAccountOpen,
  } = useStore();

  const [customerName, setCustomerName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [district, setDistrict] = useState('Dhaka');
  const [area, setArea] = useState(getThanasForDistrict('Dhaka')[0]);
  const [customArea, setCustomArea] = useState('');
  const [fullAddress, setFullAddress] = useState('');
  const [email, setEmail] = useState('');
  const [singleQty, setSingleQty] = useState(1);

  const [errors, setErrors] = useState<FieldErrors>({});
  const [signingIn, setSigningIn] = useState(false);
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [createdOrder, setCreatedOrder] = useState<Order | null>(null);
  const [preparedWhatsAppUrl, setPreparedWhatsAppUrl] = useState<string | null>(null);
  const [preparedMessage, setPreparedMessage] = useState<string>('');
  const [copied, setCopied] = useState(false);

  const availableThanas = getThanasForDistrict(district);

  useEffect(() => {
    if (!checkoutPayload) return;
    setErrors({});
    setCreatedOrder(null);
    setPreparedWhatsAppUrl(null);
    setPreparedMessage('');
    setCopied(false);
    if (checkoutPayload.mode === 'single') {
      setSingleQty(checkoutPayload.quantity);
    }
    if (currentUser) {
      setCustomerName((prev) => prev || currentUser.displayName || '');
      setEmail((prev) => prev || currentUser.email || '');
    }
  }, [checkoutPayload, currentUser]);

  const handleDistrictChange = (nextDistrict: string) => {
    setDistrict(nextDistrict);
    const nextThanas = getThanasForDistrict(nextDistrict);
    setArea(nextThanas[0] || '');
    setCustomArea('');
  };

  if (!checkoutPayload) return null;

  const isSingle = checkoutPayload.mode === 'single';
  const items = isSingle
    ? [{ product: checkoutPayload.product, quantity: singleQty }]
    : checkoutPayload.items;

  const totalQty = items.reduce((sum, item) => sum + item.quantity, 0);
  const itemsSubtotal = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const deliveryCharge =
    itemsSubtotal >= settings.freeDeliveryThreshold
      ? 0
      : district === 'Dhaka'
        ? settings.deliveryFeeDhaka
        : settings.deliveryFeeOutside;
  const grandTotal = itemsSubtotal + deliveryCharge;

  const maxSingleStock = isSingle
    ? Math.max(1, checkoutPayload.product.stockCount || 1)
    : 1;

  const resolvedArea = area === '__other__' ? customArea.trim() : area.trim();

  const handleGoogleCustomerLogin = async () => {
    setErrors((prev) => ({ ...prev, auth: undefined }));
    try {
      setSigningIn(true);
      await loginCustomer();
    } catch (err) {
      setErrors((prev) => ({
        ...prev,
        auth: err instanceof Error ? err.message : 'Google login failed.',
      }));
    } finally {
      setSigningIn(false);
    }
  };

  const validateForm = (): boolean => {
    const nextErrors: FieldErrors = {};

    if (!currentUser) {
      nextErrors.auth =
        'Please sign in with Google first so we can save & track your order status / অর্ডার ট্র্যাক করতে আগে Google দিয়ে লগইন করুন';
    }

    if (customerName.trim().length < 2) {
      nextErrors.customerName =
        'Please enter your name / অনুগ্রহ করে আপনার নাম লিখুন';
    }

    const phoneResult = validateBangladeshPhone(mobileNumber);
    if (!phoneResult.valid) {
      nextErrors.mobileNumber =
        'Enter valid BD number (017XXXXXXXX) / সঠিক মোবাইল নাম্বার দিন';
    }

    if (!district.trim()) {
      nextErrors.district = 'Select district / জেলা নির্বাচন করুন';
    }

    if (resolvedArea.length < 2) {
      nextErrors.area =
        'Select or enter Area / Thana / উপজেলা বা থানা নির্বাচন করুন';
    }

    if (fullAddress.trim().length < 5) {
      nextErrors.fullAddress =
        'Enter full delivery address / সম্পূর্ণ ঠিকানা লিখুন';
    }

    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Enter a valid email / সঠিক ইমেইল দিন';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const buildWhatsAppMessage = (orderCode: string) => {
    const itemLines = items
      .map(
        (item, idx) =>
          `${idx + 1}. ${item.product.name} (${item.product.sku}) × ${item.quantity} = ${formatBDT(
            item.product.price * item.quantity
          )}`
      )
      .join('\n');

    const lines = [
      `*NEW ORDER #${orderCode} — ${settings.storeName}*`,
      `Status: PENDING (Awaiting Admin Confirmation)`,
      `--------------------------------`,
      `*Product Details / পণ্যের বিবরণ:*`,
      itemLines,
      ``,
      `*Quantity / পরিমাণ:* ${totalQty}`,
      `*Subtotal:* ${formatBDT(itemsSubtotal)}`,
      `*Delivery Charge:* ${deliveryCharge === 0 ? 'FREE' : formatBDT(deliveryCharge)}`,
      `*Total Price / মোট মূল্য:* ${formatBDT(grandTotal)}`,
      `--------------------------------`,
      `*Customer Details / ক্রেতার তথ্য:*`,
      `Name / আপনার নাম: ${customerName.trim()}`,
      `Mobile / মোবাইল নাম্বার: ${mobileNumber.trim()}`,
      `District / জেলা: ${district.trim()}`,
      `Area / Thana / উপজেলা / থানা: ${resolvedArea}`,
      `Full Address / সম্পূর্ণ ঠিকানা: ${fullAddress.trim()}`,
    ];

    if (email.trim()) {
      lines.push(`Email / ইমেইল: ${email.trim()}`);
    }

    lines.push(`--------------------------------`);
    lines.push(`Please confirm my order.`);
    return lines.join('\n');
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      setSubmittingOrder(true);
      const savedOrder = await submitOrder({
        customerName: customerName.trim(),
        mobileNumber: mobileNumber.trim(),
        district: district.trim(),
        area: resolvedArea,
        fullAddress: fullAddress.trim(),
        customerEmail: email.trim() || currentUser?.email || '',
        items: items.map((item) => ({
          productId: item.product.id,
          name: item.product.name,
          sku: item.product.sku,
          price: item.product.price,
          quantity: item.quantity,
          imageUrl: item.product.imageUrl,
        })),
        totalQuantity: totalQty,
        subtotal: itemsSubtotal,
        deliveryCharge,
        totalAmount: grandTotal,
      });

      const message = buildWhatsAppMessage(savedOrder.orderCode);
      const storeNumber = settings.whatsappNumber.replace(/\D/g, '');
      const waUrl = `https://wa.me/${storeNumber}?text=${encodeURIComponent(message)}`;

      setCreatedOrder(savedOrder);
      setPreparedMessage(message);
      setPreparedWhatsAppUrl(waUrl);

      const link = document.createElement('a');
      link.href = waUrl;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      setErrors((prev) => ({
        ...prev,
        auth: err instanceof Error ? err.message : 'Failed to create order.',
      }));
    } finally {
      setSubmittingOrder(false);
    }
  };

  const handleCopyMessage = async () => {
    if (!preparedMessage) return;
    try {
      await navigator.clipboard.writeText(preparedMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Ignore clipboard error
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-modal-title"
    >
      {/* White Form Panel with Blue Gradient Header */}
      <div className="relative w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-2xl bg-white text-slate-900 shadow-2xl">
        <div className="sticky top-0 z-10 bg-gradient-to-r from-[#0055FF] via-[#007BFF] to-[#00AEFF] text-white px-5 py-4 flex items-center justify-between shadow-md">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center">
              <ShoppingBag className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2
                id="checkout-modal-title"
                className="font-display text-base sm:text-lg font-bold leading-tight"
              >
                Order Form / অর্ডার ফর্ম
              </h2>
              <p className="text-[11px] sm:text-xs text-blue-100">
                {settings.storeName} · Live Order Tracking
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={closeCheckout}
            aria-label="Close checkout"
            className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {preparedWhatsAppUrl && createdOrder ? (
          <div className="p-5 sm:p-6 space-y-4">
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 flex items-start gap-3">
              <Clock className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div className="text-sm text-slate-800">
                <strong className="block font-bold text-slate-900">
                  Order #{createdOrder.orderCode} Saved as Pending — Press Send in WhatsApp
                </strong>
                <span className="text-xs text-slate-600 mt-1 block">
                  অর্ডারটি আপনার অ্যাকাউন্টে <strong>Pending</strong> হিসেবে যুক্ত হয়েছে। অ্যাডমিন কনফার্ম করলে আপনার অ্যাকাউন্টে <strong>Confirmed</strong> দেখাবে। এখন WhatsApp-এ গিয়ে Send চাপুন।
                </span>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-600">
                  Order Message Preview
                </span>
                <button
                  type="button"
                  onClick={handleCopyMessage}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#0066FF] hover:underline"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="text-xs text-slate-700 whitespace-pre-wrap font-mono leading-relaxed max-h-48 overflow-y-auto">
                {preparedMessage}
              </pre>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <a
                href={preparedWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 h-11 px-4 rounded-xl bg-gradient-to-r from-[#0055FF] to-[#0095FF] hover:from-[#0044DD] hover:to-[#0080EE] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-blue-500/30"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Open WhatsApp & Send</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <button
                type="button"
                onClick={() => {
                  closeCheckout();
                  setIsCustomerAccountOpen(true);
                }}
                className="h-11 px-4 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-100 text-sm font-semibold cursor-pointer"
              >
                Track My Order
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handlePlaceOrder} noValidate className="p-5 sm:p-6 space-y-4">
            {/* Customer Google Login Gate inside Checkout */}
            {!currentUser ? (
              <div className="rounded-xl border border-blue-200 bg-blue-50 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="text-xs text-slate-700">
                  <strong className="block text-slate-900 font-semibold">
                    Customer Login Required / কাস্টমার লগইন
                  </strong>
                  Sign in with Google to save & track Pending/Confirmed status.
                </div>
                <button
                  type="button"
                  disabled={signingIn}
                  onClick={handleGoogleCustomerLogin}
                  className="h-9 px-3.5 rounded-lg bg-[#0066FF] hover:bg-[#0055DD] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>{signingIn ? 'Signing in...' : 'Sign in with Google'}</span>
                </button>
              </div>
            ) : (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 flex items-center justify-between text-xs text-emerald-800">
                <span>
                  Signed in as <strong>{currentUser.email}</strong>
                </span>
                <span className="font-semibold text-emerald-700">Verified</span>
              </div>
            )}

            {errors.auth && (
              <p className="text-xs text-rose-600 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2 flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errors.auth}</span>
              </p>
            )}

            {/* Selected Product & Total Strip */}
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-2.5">
              {items.map(({ product, quantity }) => (
                <div key={product.id} className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-lg overflow-hidden border border-slate-200 bg-slate-900 shrink-0">
                    <SmartImage src={product.imageUrl} alt={product.name} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-bold text-slate-900 truncate">
                      {product.name}
                    </div>
                    <div className="font-mono-num text-xs font-semibold text-[#0066FF]">
                      {formatBDT(product.price)} × {quantity}
                    </div>
                  </div>
                  {isSingle && (
                    <div className="flex items-center rounded-lg border border-slate-300 bg-white">
                      <button
                        type="button"
                        onClick={() => setSingleQty((q) => Math.max(1, q - 1))}
                        aria-label="Decrease quantity"
                        className="w-7 h-7 flex items-center justify-center text-slate-600 hover:text-slate-900"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-7 text-center font-mono-num text-xs font-bold text-slate-900">
                        {singleQty}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setSingleQty((q) => Math.min(maxSingleStock, q + 1))
                        }
                        aria-label="Increase quantity"
                        className="w-7 h-7 flex items-center justify-center text-slate-600 hover:text-slate-900"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                </div>
              ))}

              <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-xs">
                <span className="text-slate-600">
                  Delivery:{' '}
                  <strong className="text-slate-900">
                    {deliveryCharge === 0 ? 'FREE' : formatBDT(deliveryCharge)}
                  </strong>
                </span>
                <span className="text-slate-700 font-semibold">
                  Total / মোট:{' '}
                  <strong className="font-mono-num text-sm text-[#0066FF]">
                    {formatBDT(grandTotal)}
                  </strong>
                </span>
              </div>
            </div>

            {/* 1. Your name / আপনার নাম */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Your name / আপনার নাম <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-[#007BFF] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Enter your full name / আপনার পূর্ণ নাম"
                  className="w-full h-11 pl-10 pr-3.5 rounded-xl bg-white border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#007BFF] focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
              {errors.customerName && (
                <p className="mt-1 text-xs text-rose-600 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{errors.customerName}</span>
                </p>
              )}
            </div>

            {/* 2. Mobile number / মোবাইল নাম্বার */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Mobile number / মোবাইল নাম্বার <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-[#007BFF] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="tel"
                  value={mobileNumber}
                  onChange={(e) => setMobileNumber(e.target.value)}
                  placeholder="017XXXXXXXX"
                  className="w-full h-11 pl-10 pr-3.5 rounded-xl bg-white border border-slate-300 text-sm font-mono-num text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#007BFF] focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
              {errors.mobileNumber && (
                <p className="mt-1 text-xs text-rose-600 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{errors.mobileNumber}</span>
                </p>
              )}
            </div>

            {/* 3. District / জেলা & 4. Area / Thana / উপজেলা / থানা */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  District / জেলা <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-[#007BFF] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <select
                    value={district}
                    onChange={(e) => handleDistrictChange(e.target.value)}
                    className="w-full h-11 pl-10 pr-3 rounded-xl bg-white border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-[#007BFF] focus:ring-2 focus:ring-blue-500/20"
                  >
                    {BD_DISTRICTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
                {errors.district && (
                  <p className="mt-1 text-xs text-rose-600">{errors.district}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Area / Thana / উপজেলা / থানা <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Navigation className="w-4 h-4 text-[#007BFF] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <select
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    className="w-full h-11 pl-10 pr-3 rounded-xl bg-white border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-[#007BFF] focus:ring-2 focus:ring-blue-500/20"
                  >
                    {availableThanas.map((thana) => (
                      <option key={thana} value={thana}>
                        {thana}
                      </option>
                    ))}
                    <option value="__other__">Other Area / অন্যান্য এলাকা</option>
                  </select>
                </div>
                {errors.area && (
                  <p className="mt-1 text-xs text-rose-600">{errors.area}</p>
                )}
              </div>
            </div>

            {area === '__other__' && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Specify Area / Thana Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={customArea}
                  onChange={(e) => setCustomArea(e.target.value)}
                  placeholder="Type your area or thana name"
                  className="w-full h-11 px-3.5 rounded-xl bg-white border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-[#007BFF]"
                />
              </div>
            )}

            {/* 5. Full address / সম্পূর্ণ ঠিকানা */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Full address / সম্পূর্ণ ঠিকানা <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Home className="w-4 h-4 text-[#007BFF] absolute left-3.5 top-3.5 pointer-events-none" />
                <textarea
                  rows={2}
                  value={fullAddress}
                  onChange={(e) => setFullAddress(e.target.value)}
                  placeholder="House, Road, Block, Landmark / বাসা, রোড, এলাকা"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#007BFF] focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
              {errors.fullAddress && (
                <p className="mt-1 text-xs text-rose-600 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{errors.fullAddress}</span>
                </p>
              )}
            </div>

            {/* 6. Email (optional) / ইমেইল (ঐচ্ছিক) */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Email (optional) / ইমেইল (ঐচ্ছিক)
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#007BFF] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full h-11 pl-10 pr-3.5 rounded-xl bg-white border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#007BFF] focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
              {errors.email && (
                <p className="mt-1 text-xs text-rose-600">{errors.email}</p>
              )}
            </div>

            {/* Blue Submit Button */}
            <button
              type="submit"
              disabled={submittingOrder}
              className="w-full h-12 rounded-xl bg-gradient-to-r from-[#0055FF] via-[#007BFF] to-[#00A3FF] hover:from-[#0044DD] hover:to-[#008EE6] disabled:opacity-60 text-white font-bold text-sm sm:text-base flex items-center justify-center gap-2 shadow-lg shadow-blue-500/30 transition-all cursor-pointer"
            >
              <MessageCircle className="w-5 h-5" />
              <span>
                {submittingOrder
                  ? 'Saving Order...'
                  : 'Place Order / অর্ডার করুন'}
              </span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
