import React, { useState } from 'react';
import { CheckCircle2, KeyRound, MessageCircle, Save } from 'lucide-react';
import { useStore } from '@/src/context/StoreContext';
import { validateWhatsAppStoreNumber } from '@/src/data/seedData';

export function WhatsAppSettingsPanel() {
  const { settings, saveSettings } = useStore();
  const [waNumber, setWaNumber] = useState(settings.whatsappNumber);
  const [error, setError] = useState<string | null>(null);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSavedMsg(null);
    const result = validateWhatsAppStoreNumber(waNumber);
    if (!result.valid) {
      setError(
        'Enter a valid international WhatsApp number without +, e.g. 88017XXXXXXXX.'
      );
      return;
    }
    await saveSettings({ ...settings, whatsappNumber: result.normalized });
    setWaNumber(result.normalized);
    setSavedMsg(
      `WhatsApp order number updated to ${result.normalized}. All new checkout orders now route here.`
    );
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-white">
          WhatsApp Order Settings
        </h2>
        <p className="text-sm text-slate-400 mt-1">
          Configure the single WhatsApp number that receives every customer order from the bilingual checkout form.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="rounded-xl bg-[#0B0F17] border border-slate-800 p-6 space-y-4"
      >
        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1.5">
            Store WhatsApp Order Number (International Format)
          </label>
          <div className="relative">
            <MessageCircle className="w-4 h-4 text-[#00A3FF] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={waNumber}
              onChange={(e) => setWaNumber(e.target.value)}
              placeholder="88017XXXXXXXX"
              className="w-full h-11 pl-10 pr-4 rounded-lg bg-[#070A10] border border-slate-700 text-sm font-mono-num text-white focus:outline-none focus:border-[#00A3FF]"
            />
          </div>
          <p className="text-xs text-slate-400 mt-1.5">
            Format example for Bangladesh: <code className="text-[#00A3FF]">8801712345678</code> (include country code 88 without + or spaces).
          </p>
        </div>

        {error && (
          <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300">
            {error}
          </div>
        )}

        {savedMsg && (
          <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-200 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{savedMsg}</span>
          </div>
        )}

        <div className="pt-2">
          <button
            type="submit"
            className="h-10 px-5 rounded-lg bg-[#00A3FF] hover:bg-[#22B2FF] text-[#04070D] font-semibold text-sm inline-flex items-center gap-2 electric-glow cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Save WhatsApp Number</span>
          </button>
        </div>
      </form>

      <div className="rounded-xl bg-[#070A10] border border-slate-800 p-4 text-xs text-slate-400 space-y-1.5">
        <div className="font-semibold text-slate-200">Active Checkout Link Target</div>
        <div className="font-mono text-[#00A3FF] break-all">
          https://wa.me/{settings.whatsappNumber}?text=...
        </div>
      </div>
    </div>
  );
}

export function StoreSettingsPanel() {
  const { settings, saveSettings, isFirebaseMode, changeAdminPassword } = useStore();
  const [form, setForm] = useState(settings);
  const [saved, setSaved] = useState(false);

  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [pwMsg, setPwMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const handleSaveStore = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(false);
    await saveSettings(form);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwMsg(null);
    if (newPw.length < 6) {
      setPwMsg({ ok: false, text: 'New password must be at least 6 characters.' });
      return;
    }
    try {
      await changeAdminPassword(currentPw, newPw);
      setCurrentPw('');
      setNewPw('');
      setPwMsg({ ok: true, text: 'Admin password updated in Firebase Authentication.' });
    } catch (err) {
      setPwMsg({
        ok: false,
        text: err instanceof Error ? err.message : 'Could not update password.',
      });
    }
  };

  return (
    <div className="max-w-3xl space-y-8">
      <div>
        <h2 className="font-display text-2xl font-bold text-white">Store Settings</h2>
        <p className="text-sm text-slate-400 mt-1">
          Customize storefront branding, contact details, delivery fees, and administrator security.
        </p>
      </div>

      <form
        onSubmit={handleSaveStore}
        className="rounded-xl bg-[#0B0F17] border border-slate-800 p-6 space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Store Name
            </label>
            <input
              type="text"
              value={form.storeName}
              onChange={(e) => setForm({ ...form, storeName: e.target.value })}
              className="w-full h-10 px-3.5 rounded-lg bg-[#070A10] border border-slate-700 text-sm text-white focus:outline-none focus:border-[#00A3FF]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Tagline
            </label>
            <input
              type="text"
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              className="w-full h-10 px-3.5 rounded-lg bg-[#070A10] border border-slate-700 text-sm text-white focus:outline-none focus:border-[#00A3FF]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Contact Phone
            </label>
            <input
              type="text"
              value={form.contactPhone}
              onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
              className="w-full h-10 px-3.5 rounded-lg bg-[#070A10] border border-slate-700 text-sm font-mono-num text-white focus:outline-none focus:border-[#00A3FF]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Contact Email
            </label>
            <input
              type="email"
              value={form.contactEmail}
              onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
              className="w-full h-10 px-3.5 rounded-lg bg-[#070A10] border border-slate-700 text-sm text-white focus:outline-none focus:border-[#00A3FF]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Dhaka Delivery Charge (৳)
            </label>
            <input
              type="number"
              min={0}
              value={form.deliveryFeeDhaka}
              onChange={(e) =>
                setForm({ ...form, deliveryFeeDhaka: Number(e.target.value || 0) })
              }
              className="w-full h-10 px-3.5 rounded-lg bg-[#070A10] border border-slate-700 text-sm font-mono-num text-white focus:outline-none focus:border-[#00A3FF]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Outside Dhaka Charge (৳)
            </label>
            <input
              type="number"
              min={0}
              value={form.deliveryFeeOutside}
              onChange={(e) =>
                setForm({ ...form, deliveryFeeOutside: Number(e.target.value || 0) })
              }
              className="w-full h-10 px-3.5 rounded-lg bg-[#070A10] border border-slate-700 text-sm font-mono-num text-white focus:outline-none focus:border-[#00A3FF]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Free Delivery Minimum (৳)
            </label>
            <input
              type="number"
              min={0}
              value={form.freeDeliveryThreshold}
              onChange={(e) =>
                setForm({
                  ...form,
                  freeDeliveryThreshold: Number(e.target.value || 0),
                })
              }
              className="w-full h-10 px-3.5 rounded-lg bg-[#070A10] border border-slate-700 text-sm font-mono-num text-white focus:outline-none focus:border-[#00A3FF]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Service Hours
            </label>
            <input
              type="text"
              value={form.serviceHours}
              onChange={(e) => setForm({ ...form, serviceHours: e.target.value })}
              className="w-full h-10 px-3.5 rounded-lg bg-[#070A10] border border-slate-700 text-sm text-white focus:outline-none focus:border-[#00A3FF]"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1.5">
            Store Address
          </label>
          <input
            type="text"
            value={form.storeAddress}
            onChange={(e) => setForm({ ...form, storeAddress: e.target.value })}
            className="w-full h-10 px-3.5 rounded-lg bg-[#070A10] border border-slate-700 text-sm text-white focus:outline-none focus:border-[#00A3FF]"
          />
        </div>

        <div className="flex items-center gap-3 pt-2">
          <button
            type="submit"
            className="h-10 px-5 rounded-lg bg-[#00A3FF] hover:bg-[#22B2FF] text-[#04070D] font-semibold text-sm inline-flex items-center gap-2 electric-glow cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Save Store Settings</span>
          </button>
          {saved && (
            <span className="text-xs text-emerald-400 font-medium">
              Store settings updated!
            </span>
          )}
        </div>
      </form>

      {/* Admin Password Change Section */}
      <form
        onSubmit={handlePasswordChange}
        className="rounded-xl bg-[#0B0F17] border border-slate-800 p-6 space-y-4"
      >
        <div className="flex items-center gap-2.5">
          <KeyRound className="w-5 h-5 text-[#00A3FF]" />
          <h3 className="font-display text-base font-bold text-white">
            Admin Password Management
          </h3>
        </div>
        <p className="text-xs text-slate-400">
          {isFirebaseMode
            ? 'Update your Firebase Authentication password securely after verifying your current password.'
            : 'Demo Preview Mode: Password changes require Firebase Authentication to be connected. Connect Firebase first to manage live admin credentials.'}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Current Password
            </label>
            <input
              type="password"
              value={currentPw}
              onChange={(e) => setCurrentPw(e.target.value)}
              disabled={!isFirebaseMode}
              className="w-full h-10 px-3.5 rounded-lg bg-[#070A10] border border-slate-700 text-sm text-white disabled:opacity-50"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              New Password
            </label>
            <input
              type="password"
              value={newPw}
              onChange={(e) => setNewPw(e.target.value)}
              disabled={!isFirebaseMode}
              className="w-full h-10 px-3.5 rounded-lg bg-[#070A10] border border-slate-700 text-sm text-white disabled:opacity-50"
            />
          </div>
        </div>

        {pwMsg && (
          <p
            className={`text-xs rounded-lg px-3 py-2 border ${
              pwMsg.ok
                ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-200'
                : 'border-amber-500/35 bg-amber-500/10 text-amber-200'
            }`}
          >
            {pwMsg.text}
          </p>
        )}

        <button
          type="submit"
          disabled={!isFirebaseMode}
          className="h-10 px-4 rounded-lg border border-slate-700 hover:border-[#00A3FF] disabled:opacity-50 text-xs font-semibold text-white cursor-pointer"
        >
          Update Password
        </button>
      </form>
    </div>
  );
}
