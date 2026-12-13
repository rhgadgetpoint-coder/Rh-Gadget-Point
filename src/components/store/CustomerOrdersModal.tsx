import { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  LogIn,
  LogOut,
  MessageCircle,
  PackageCheck,
  ShoppingBag,
  Truck,
  User as UserIcon,
  X,
  XCircle,
} from 'lucide-react';
import { useStore } from '@/src/context/StoreContext';
import { formatBDT } from '@/src/data/seedData';
import type { OrderStatus } from '@/src/types/store';

function getStatusDisplay(status: OrderStatus) {
  switch (status) {
    case 'confirmed':
      return {
        label: 'Confirmed / কনফার্মড',
        color: 'text-emerald-400 border-emerald-500/40 bg-emerald-500/10',
        Icon: CheckCircle2,
      };
    case 'shipped':
      return {
        label: 'Shipped / পাঠানো হয়েছে',
        color: 'text-sky-400 border-sky-500/40 bg-sky-500/10',
        Icon: Truck,
      };
    case 'delivered':
      return {
        label: 'Delivered / ডেলিভারড',
        color: 'text-emerald-300 border-emerald-400/40 bg-emerald-500/15',
        Icon: PackageCheck,
      };
    case 'cancelled':
      return {
        label: 'Cancelled / বাতিল',
        color: 'text-rose-400 border-rose-500/40 bg-rose-500/10',
        Icon: XCircle,
      };
    default:
      return {
        label: 'Pending / পেন্ডিং',
        color: 'text-amber-400 border-amber-500/40 bg-amber-500/10',
        Icon: Clock,
      };
  }
}

export function CustomerOrdersModal() {
  const {
    isCustomerAccountOpen,
    setIsCustomerAccountOpen,
    currentUser,
    customerOrders,
    loginCustomer,
    logoutCustomer,
    settings,
  } = useStore();

  const [authError, setAuthError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  if (!isCustomerAccountOpen) return null;

  const handleGoogleLogin = async () => {
    setAuthError(null);
    try {
      setSigningIn(true);
      await loginCustomer();
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Google sign-in failed. Please try again.'
      );
    } finally {
      setSigningIn(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Customer Account and Orders"
    >
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-[#070B12] neon-card-border shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 z-10 px-5 py-4 bg-[#070B12]/95 backdrop-blur-md border-b border-[#00B4FF]/35 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <UserIcon className="w-5 h-5 text-[#00B4FF]" />
            <div>
              <h2 className="font-display text-lg font-bold text-white">
                Customer Account & Orders / আমার অর্ডার
              </h2>
              <p className="text-xs text-slate-400">
                Track live order status (Pending / Confirmed)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsCustomerAccountOpen(false)}
            aria-label="Close customer orders"
            className="w-9 h-9 rounded-lg border border-slate-800 flex items-center justify-center text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          {!currentUser ? (
            <div className="rounded-xl bg-[#04070D] border border-[#00B4FF]/35 p-6 text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-[#00A3FF]/15 border border-[#00B4FF]/50 flex items-center justify-center mx-auto text-[#00B4FF]">
                <LogIn className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-display text-lg font-bold text-white">
                  Sign in to Track Your Orders
                </h3>
                <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
                  কাস্টমার অ্যাকাউন্টে লগইন করলে আপনার অর্ডারটি Pending নাকি Admin থেকে Confirmed হয়েছে তা সরাসরি দেখতে পারবেন।
                </p>
              </div>

              {authError && (
                <p className="text-xs text-rose-300 bg-rose-500/10 border border-rose-500/35 rounded-lg px-3 py-2">
                  {authError}
                </p>
              )}

              <button
                type="button"
                disabled={signingIn}
                onClick={handleGoogleLogin}
                className="h-11 px-6 rounded-xl bg-gradient-to-r from-[#0066FF] to-[#00AEFF] hover:from-[#0055DD] hover:to-[#0099EE] text-white font-semibold text-sm inline-flex items-center gap-2 electric-glow cursor-pointer"
              >
                <LogIn className="w-4 h-4" />
                <span>{signingIn ? 'Signing In...' : 'Sign in with Google'}</span>
              </button>
            </div>
          ) : (
            <>
              {/* Profile Summary */}
              <div className="rounded-xl bg-[#04070D] border border-slate-800 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-semibold text-white">
                    {currentUser.displayName || 'Customer Account'}
                  </div>
                  <div className="text-xs text-slate-400">{currentUser.email}</div>
                </div>
                <button
                  type="button"
                  onClick={logoutCustomer}
                  className="h-9 px-3.5 rounded-lg border border-rose-500/35 text-xs font-medium text-rose-300 hover:bg-rose-500/15 inline-flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Logout</span>
                </button>
              </div>

              {/* Orders List */}
              {customerOrders.length === 0 ? (
                <div className="rounded-xl border border-slate-800 bg-[#04070D] p-8 text-center space-y-2">
                  <ShoppingBag className="w-8 h-8 text-slate-600 mx-auto" />
                  <p className="text-sm font-medium text-slate-200">
                    No orders found yet / এখনো কোনো অর্ডার নেই
                  </p>
                  <p className="text-xs text-slate-400">
                    Click BUY NOW on any product to place your first order.
                  </p>
                </div>
              ) : (
                <div className="space-y-3.5">
                  {customerOrders.map((order) => {
                    const statusInfo = getStatusDisplay(order.status);
                    const StatusIcon = statusInfo.Icon;
                    const waRefUrl = `https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(
                      `Hello ${settings.storeName}, checking status for Order #${order.orderCode} (${order.customerName}).`
                    )}`;

                    return (
                      <div
                        key={order.id}
                        className="rounded-xl bg-[#04070D] border border-slate-800 p-4 space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-800/80">
                          <div>
                            <span className="font-mono-num text-sm font-bold text-white">
                              #{order.orderCode}
                            </span>
                            <span className="text-xs text-slate-400 ml-2.5">
                              {new Date(order.createdAt).toLocaleString()}
                            </span>
                          </div>
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-semibold ${statusInfo.color}`}
                          >
                            <StatusIcon className="w-3.5 h-3.5" />
                            <span>{statusInfo.label}</span>
                          </span>
                        </div>

                        <div className="space-y-1.5">
                          {order.items.map((item, idx) => (
                            <div
                              key={idx}
                              className="flex items-center justify-between text-xs text-slate-300"
                            >
                              <span className="truncate pr-3">
                                {item.name} × {item.quantity}
                              </span>
                              <span className="font-mono-num text-white shrink-0">
                                {formatBDT(item.price * item.quantity)}
                              </span>
                            </div>
                          ))}
                        </div>

                        {order.adminNote && (
                          <div className="rounded-lg bg-[#0B1220] border border-[#00B4FF]/30 px-3 py-2 text-xs text-sky-200">
                            <strong className="text-[#00B4FF]">Store Note:</strong>{' '}
                            {order.adminNote}
                          </div>
                        )}

                        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800/80 text-xs">
                          <span className="text-slate-400">
                            {order.area}, {order.district} ·{' '}
                            <strong className="font-mono-num text-[#00B4FF]">
                              {formatBDT(order.totalAmount)}
                            </strong>
                          </span>
                          <a
                            href={waRefUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-[#00B4FF] hover:underline font-medium"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            <span>WhatsApp Support</span>
                          </a>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
