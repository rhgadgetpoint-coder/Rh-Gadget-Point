import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  PackageCheck,
  Search,
  Trash2,
  Truck,
  XCircle,
} from 'lucide-react';
import { useStore } from '@/src/context/StoreContext';
import { formatBDT } from '@/src/data/seedData';
import type { OrderStatus } from '@/src/types/store';

const STATUS_BADGE: Record<OrderStatus, { label: string; cls: string }> = {
  pending: {
    label: 'Pending',
    cls: 'text-amber-300 border-amber-500/40 bg-amber-500/10',
  },
  confirmed: {
    label: 'Confirmed',
    cls: 'text-emerald-300 border-emerald-500/40 bg-emerald-500/10',
  },
  shipped: {
    label: 'Shipped',
    cls: 'text-sky-300 border-sky-500/40 bg-sky-500/10',
  },
  delivered: {
    label: 'Delivered',
    cls: 'text-emerald-200 border-emerald-400/50 bg-emerald-500/15',
  },
  cancelled: {
    label: 'Cancelled',
    cls: 'text-rose-300 border-rose-500/40 bg-rose-500/10',
  },
};

export function OrdersManagerPanel() {
  const { adminOrders, updateOrderStatus, deleteOrder } = useStore();
  const [filterStatus, setFilterStatus] = useState<'all' | OrderStatus>('all');
  const [search, setSearch] = useState('');
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return adminOrders.filter((ord) => {
      if (filterStatus !== 'all' && ord.status !== filterStatus) return false;
      if (!q) return true;
      return (
        ord.orderCode.toLowerCase().includes(q) ||
        ord.customerName.toLowerCase().includes(q) ||
        ord.mobileNumber.toLowerCase().includes(q) ||
        ord.district.toLowerCase().includes(q)
      );
    });
  }, [adminOrders, filterStatus, search]);

  const counts = useMemo(() => {
    return {
      all: adminOrders.length,
      pending: adminOrders.filter((o) => o.status === 'pending').length,
      confirmed: adminOrders.filter((o) => o.status === 'confirmed').length,
      shipped: adminOrders.filter((o) => o.status === 'shipped').length,
      delivered: adminOrders.filter((o) => o.status === 'delivered').length,
      cancelled: adminOrders.filter((o) => o.status === 'cancelled').length,
    };
  }, [adminOrders]);

  const handleStatusChange = async (orderId: string, nextStatus: OrderStatus) => {
    setError(null);
    const currentOrder = adminOrders.find((o) => o.id === orderId);
    const note =
      noteDrafts[orderId] !== undefined
        ? noteDrafts[orderId]
        : currentOrder?.adminNote || '';
    try {
      setBusyId(orderId);
      await updateOrderStatus(orderId, nextStatus, note);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to update order status.'
      );
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-white">
          Order Management (Confirm / Pending)
        </h2>
        <p className="text-sm text-slate-400 mt-1">
          Review customer orders and control status between Pending, Confirmed, Shipped, Delivered, or Cancelled. Changes sync live to the customer’s account.
        </p>
      </div>

      {/* Filter Tabs + Search */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 rounded-lg bg-[#0B0F17] border border-slate-800 overflow-x-auto">
          {(
            [
              ['all', `All (${counts.all})`],
              ['pending', `Pending (${counts.pending})`],
              ['confirmed', `Confirmed (${counts.confirmed})`],
              ['shipped', `Shipped (${counts.shipped})`],
              ['delivered', `Delivered (${counts.delivered})`],
              ['cancelled', `Cancelled (${counts.cancelled})`],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilterStatus(key)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap cursor-pointer ${
                filterStatus === key
                  ? 'bg-[#00A3FF] text-black font-semibold'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order ID, name, phone..."
            className="w-full h-10 pl-9 pr-3 rounded-lg bg-[#0B0F17] border border-slate-800 text-xs text-white focus:outline-none focus:border-[#00A3FF]"
          />
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-300">
          {error}
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-slate-800 bg-[#0B0F17] p-10 text-center text-sm text-slate-400">
          No customer orders match this filter yet.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((order) => {
            const badge = STATUS_BADGE[order.status];
            const draftNote =
              noteDrafts[order.id] !== undefined
                ? noteDrafts[order.id]
                : order.adminNote;
            const isBusy = busyId === order.id;

            return (
              <div
                key={order.id}
                className="rounded-xl bg-[#0B0F17] border border-slate-800 p-5 space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-slate-800/80">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono-num text-base font-bold text-white">
                        #{order.orderCode}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-md border text-xs font-semibold ${badge.cls}`}
                      >
                        {badge.label}
                      </span>
                    </div>
                    <div className="text-xs text-slate-400 mt-1">
                      Placed: {new Date(order.createdAt).toLocaleString()} · Account:{' '}
                      <span className="text-slate-300">
                        {order.customerEmail || order.userId}
                      </span>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="font-mono-num text-lg font-bold text-[#00A3FF]">
                      {formatBDT(order.totalAmount)}
                    </div>
                    <div className="text-xs text-slate-400">
                      {order.totalQuantity} items · Delivery{' '}
                      {order.deliveryCharge === 0
                        ? 'FREE'
                        : formatBDT(order.deliveryCharge)}
                    </div>
                  </div>
                </div>

                {/* Customer & Shipping Info + Items */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="rounded-lg bg-[#070A10] border border-slate-800/80 p-3.5 space-y-1">
                    <div className="font-semibold text-slate-200 mb-1">
                      Customer & Delivery
                    </div>
                    <div className="text-white font-medium">{order.customerName}</div>
                    <div className="font-mono-num text-[#00A3FF]">
                      {order.mobileNumber}
                    </div>
                    <div className="text-slate-300">
                      {order.area}, {order.district}
                    </div>
                    <div className="text-slate-400">{order.fullAddress}</div>
                  </div>

                  <div className="rounded-lg bg-[#070A10] border border-slate-800/80 p-3.5 space-y-1.5">
                    <div className="font-semibold text-slate-200 mb-1">
                      Ordered Products
                    </div>
                    {order.items.map((item, idx) => (
                      <div key={idx} className="flex justify-between gap-2 text-slate-300">
                        <span className="truncate">
                          {item.name} ({item.sku}) × {item.quantity}
                        </span>
                        <span className="font-mono-num text-white shrink-0">
                          {formatBDT(item.price * item.quantity)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Admin Note + Quick Status Controls */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-2 border-t border-slate-800/80">
                  <input
                    type="text"
                    value={draftNote}
                    onChange={(e) =>
                      setNoteDrafts((prev) => ({
                        ...prev,
                        [order.id]: e.target.value,
                      }))
                    }
                    placeholder="Optional note for customer (e.g. Courier tracking / Confirmed call)..."
                    className="flex-1 h-9 px-3 rounded-lg bg-[#070A10] border border-slate-700 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-[#00A3FF]"
                  />

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleStatusChange(order.id, 'confirmed')}
                      className="h-9 px-3 rounded-lg bg-emerald-500/15 border border-emerald-500/45 hover:bg-emerald-500 hover:text-black text-emerald-300 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Confirm</span>
                    </button>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleStatusChange(order.id, 'pending')}
                      className="h-9 px-3 rounded-lg bg-amber-500/15 border border-amber-500/45 hover:bg-amber-500 hover:text-black text-amber-300 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Clock className="w-3.5 h-3.5" />
                      <span>Pending</span>
                    </button>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleStatusChange(order.id, 'shipped')}
                      className="h-9 px-3 rounded-lg bg-sky-500/15 border border-sky-500/45 hover:bg-sky-500 hover:text-black text-sky-300 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Truck className="w-3.5 h-3.5" />
                      <span>Shipped</span>
                    </button>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleStatusChange(order.id, 'delivered')}
                      className="h-9 px-3 rounded-lg border border-slate-700 hover:border-emerald-400 text-slate-200 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <PackageCheck className="w-3.5 h-3.5" />
                      <span>Delivered</span>
                    </button>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleStatusChange(order.id, 'cancelled')}
                      className="h-9 px-3 rounded-lg border border-rose-500/35 text-rose-300 hover:bg-rose-500/15 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Cancel</span>
                    </button>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => deleteOrder(order.id)}
                      aria-label={`Delete order ${order.orderCode}`}
                      className="w-9 h-9 rounded-lg border border-slate-800 hover:border-rose-500/50 text-slate-400 hover:text-rose-400 inline-flex items-center justify-center cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
