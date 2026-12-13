import { CheckCircle2, Database, KeyRound, ShieldCheck } from 'lucide-react';
import {
  AUTHORIZED_ADMIN_EMAIL,
  firebaseConfig,
  isFirebaseConfigured,
} from '@/src/config/firebase';
import { useStore } from '@/src/context/StoreContext';

export function FirebaseGuidePanel() {
  const { needsFirestoreSeed, seedInitialCatalogToFirestore } = useStore();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-white">
          Firebase Connection Status
        </h2>
        <p className="text-sm text-slate-400 mt-1">
          Live Cloud Firestore database, Authentication, and Storage configuration for RH GADGET POINT.
        </p>
      </div>

      <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-4 flex items-start gap-3 text-emerald-200">
        <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
        <div className="text-sm">
          <div className="font-semibold text-white">
            {isFirebaseConfigured
              ? 'Production Firebase Connected'
              : 'Firebase Pending Configuration'}
          </div>
          <p className="text-xs mt-1 opacity-90">
            Project ID:{' '}
            <code className="font-mono text-white">{firebaseConfig.projectId}</code> ·
            Database ID:{' '}
            <code className="font-mono text-white">
              {firebaseConfig.firestoreDatabaseId}
            </code>
          </p>
        </div>
      </div>

      {needsFirestoreSeed && (
        <div className="rounded-xl border border-[#00B4FF]/45 bg-[#00A3FF]/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-xs text-slate-200">
            Cloud Firestore does not have any catalog documents yet. Click to write the initial products, categories, banners, and store settings.
          </div>
          <button
            type="button"
            onClick={() => seedInitialCatalogToFirestore()}
            className="h-9 px-4 rounded-lg bg-[#00A3FF] text-black text-xs font-semibold whitespace-nowrap cursor-pointer"
          >
            Publish Starter Catalog
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-xl bg-[#0B0F17] border border-slate-800 p-4 space-y-1.5">
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            <KeyRound className="w-4 h-4 text-[#00A3FF]" />
            <span>Authentication</span>
          </div>
          <p className="text-xs text-slate-400">
            Google Sign-In is active for{' '}
            <span className="text-slate-200">{AUTHORIZED_ADMIN_EMAIL}</span>. To also enable Email/Password sign-in, enable Email/Password in Firebase Console → Authentication → Sign-in method and add your user.
          </p>
        </div>

        <div className="rounded-xl bg-[#0B0F17] border border-slate-800 p-4 space-y-1.5">
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            <Database className="w-4 h-4 text-[#00A3FF]" />
            <span>Cloud Firestore</span>
          </div>
          <p className="text-xs text-slate-400">
            Every product, price, category, banner, and WhatsApp order number edit saves directly to Cloud Firestore with hardened security rules.
          </p>
        </div>

        <div className="rounded-xl bg-[#0B0F17] border border-slate-800 p-4 space-y-1.5">
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            <ShieldCheck className="w-4 h-4 text-[#00A3FF]" />
            <span>Hardened Rules</span>
          </div>
          <p className="text-xs text-slate-400">
            Public visitors can read published catalog items; only verified admin writes matching the schema blueprint are permitted.
          </p>
        </div>
      </div>
    </div>
  );
}
