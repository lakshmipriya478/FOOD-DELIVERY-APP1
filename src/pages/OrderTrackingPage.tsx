import {
  CheckCircle2,
  ChefHat,
  Clock,
  MapPin,
  PackageCheck,
  Search,
  ShoppingBag,
  Truck,
  XCircle,
} from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { api } from '../lib/api';
import { PostOrderFunZone } from '../components/PostOrderFunZone';
import type { Order, OrderStatus } from '../types';

interface OrderTrackingPageProps {
  initialOrder: Order | null;
  recentOrders: Order[];
  onBrowseRestaurants?: () => void;
  onOrderUpdated?: (order: Order) => void;
}

const STEPS: {
  status: OrderStatus;
  label: string;
  desc: string;
  icon: typeof CheckCircle2;
}[] = [
  {
    status: 'Confirmed',
    label: 'Order Confirmed',
    desc: 'Kitchen received your order',
    icon: CheckCircle2,
  },
  {
    status: 'Preparing',
    label: 'Preparing Meal',
    desc: 'Chefs are cooking your dishes',
    icon: ChefHat,
  },
  {
    status: 'Out for Delivery',
    label: 'Out for Delivery',
    desc: 'Courier is on the way',
    icon: Truck,
  },
  {
    status: 'Delivered',
    label: 'Delivered',
    desc: 'Arrived at your doorstep',
    icon: PackageCheck,
  },
];

export function OrderTrackingPage({
  initialOrder,
  recentOrders,
  onBrowseRestaurants,
  onOrderUpdated,
}: OrderTrackingPageProps) {
  const [lookupInput, setLookupInput] = useState(
    initialOrder?.orderCode ?? recentOrders[0]?.orderCode ?? ''
  );
  const [order, setOrder] = useState<Order | null>(
    initialOrder ?? recentOrders[0] ?? null
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchOrder = async (code: string, quiet = false) => {
    if (!code.trim()) return;
    if (!quiet) {
      setLoading(true);
      setError('');
    }
    try {
      const res = await api.trackOrder(code.trim());
      setOrder(res.order);
      onOrderUpdated?.(res.order);
      setError('');
    } catch (err) {
      if (!quiet) {
        setOrder(null);
        setError(
          err instanceof Error ? err.message : 'Unable to locate order.'
        );
      }
    } finally {
      if (!quiet) setLoading(false);
    }
  };

  useEffect(() => {
    if (initialOrder) {
      setOrder(initialOrder);
      setLookupInput(initialOrder.orderCode);
      setError('');
    } else if (recentOrders.length > 0) {
      setOrder(recentOrders[0]);
      setLookupInput(recentOrders[0].orderCode);
      fetchOrder(recentOrders[0].orderCode, true);
    } else {
      setOrder(null);
      setLookupInput('');
    }
  }, [initialOrder, recentOrders]);

  useEffect(() => {
    if (
      !order ||
      order.status === 'Delivered' ||
      order.status === 'Cancelled'
    ) {
      return;
    }
    const timer = setInterval(() => {
      fetchOrder(order.orderCode, true);
    }, 4000);
    return () => clearInterval(timer);
  }, [order?.orderCode, order?.status]);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    fetchOrder(lookupInput);
  };

  const activeStepIndex = order
    ? STEPS.findIndex((s) => s.status === order.status)
    : -1;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div className="flex flex-col gap-4 border-b border-stone-200 pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-[#171614]">
            Live Order Tracking
          </h1>
          <p className="mt-1 text-sm text-[#6B6661]">
            Enter your tracking ID to follow kitchen preparation and courier
            arrival in real time.
          </p>
        </div>

        <form onSubmit={handleSearch} className="flex items-center gap-2">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B6661]"
              aria-hidden="true"
            />
            <label htmlFor="track-code-input" className="sr-only">
              Order tracking code
            </label>
            <input
              id="track-code-input"
              type="text"
              value={lookupInput}
              onChange={(e) => setLookupInput(e.target.value)}
              placeholder="e.g. FD-1042"
              className="w-48 rounded-lg border border-stone-200 bg-white py-2 pl-9 pr-3 text-sm font-medium uppercase text-[#171614] tabular-nums focus:border-[#E84A27] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="rounded-lg bg-[#E84A27] px-4 py-2 text-sm font-semibold text-white hover:bg-[#CF3D1D] transition-colors cursor-pointer"
          >
            Track
          </button>
        </form>
      </div>

      {recentOrders.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-[#6B6661]">
          <span>Your recent orders:</span>
          {recentOrders.map((ro) => (
            <button
              key={ro.id}
              type="button"
              onClick={() => {
                setLookupInput(ro.orderCode);
                fetchOrder(ro.orderCode);
              }}
              className="rounded-md border border-stone-200 bg-white px-2.5 py-1 font-semibold text-[#171614] hover:border-[#E84A27] tabular-nums cursor-pointer"
            >
              {ro.orderCode}
            </button>
          ))}
        </div>
      )}

      {loading && (
        <div className="mt-8 rounded-xl border border-stone-200 bg-white p-8 text-center text-sm text-[#6B6661]">
          Fetching live order status...
        </div>
      )}

      {error && !loading && (
        <div className="mt-8 rounded-xl border border-stone-200 bg-white p-8 text-center">
          <p className="font-display text-lg font-semibold text-[#171614]">
            {error}
          </p>
          <p className="mt-1 text-sm text-[#6B6661]">
            Place an order from any restaurant to start live tracking, or verify
            your Order ID.
          </p>
        </div>
      )}

      {!order && !loading && !error && (
        <div className="mt-8 rounded-xl border border-stone-200 bg-white p-10 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FAF9F7] border border-stone-200 text-[#E84A27]">
            <ShoppingBag className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="mt-4 font-display text-xl font-bold text-[#171614]">
            No active order to track yet
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#6B6661] leading-relaxed">
            Live order tracking activates automatically right after you place an
            order. Add dishes from a restaurant and complete checkout to watch
            preparation and delivery in real time.
          </p>
          {onBrowseRestaurants && (
            <button
              type="button"
              onClick={onBrowseRestaurants}
              className="mt-6 rounded-lg bg-[#E84A27] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#CF3D1D] transition-colors cursor-pointer"
            >
              Browse Restaurants &amp; Order
            </button>
          )}
        </div>
      )}

      {order && !loading && (
        <div className="mt-8 space-y-6">
          {/* Status Banner + Progress Stepper */}
          <section className="rounded-xl border border-stone-200 bg-white p-6">
            <div className="flex flex-col gap-4 border-b border-stone-100 pb-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs font-medium text-[#6B6661] tabular-nums">
                  Order {order.orderCode}
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  Placed {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
                <h2 className="mt-1 font-display text-2xl font-bold text-[#171614]">
                  {order.status === 'Cancelled'
                    ? 'Order Cancelled'
                    : order.status === 'Delivered'
                    ? 'Delivered to Doorstep'
                    : `${order.status}`}
                </h2>
              </div>

              <div className="flex items-center gap-2 text-sm font-semibold text-[#171614] tabular-nums">
                <Clock className="h-4 w-4 text-[#E84A27]" aria-hidden="true" />
                {order.status === 'Delivered'
                  ? 'Arrived'
                  : order.status === 'Cancelled'
                  ? 'Cancelled'
                  : `ETA ${order.etaMinutes} mins`}
              </div>
            </div>

            {order.status === 'Cancelled' ? (
              <div className="mt-5 flex items-center gap-3 rounded-lg bg-red-50 p-4 text-sm text-[#B91C1C]">
                <XCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>
                  This order was cancelled. Any prepaid amount is refunded
                  automatically.
                </span>
              </div>
            ) : (
              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-4">
                {STEPS.map((step, index) => {
                  const Icon = step.icon;
                  const completed = index <= activeStepIndex;
                  const current = index === activeStepIndex;
                  return (
                    <div
                      key={step.status}
                      className={`rounded-lg border p-4 transition-colors ${
                        current
                          ? 'border-[#E84A27] bg-[#FAF9F7]'
                          : completed
                          ? 'border-stone-200 bg-white'
                          : 'border-stone-100 bg-[#FAF9F7] opacity-60'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <Icon
                          className={`h-4 w-4 ${
                            completed ? 'text-[#E84A27]' : 'text-[#6B6661]'
                          }`}
                          aria-hidden="true"
                        />
                        <span className="text-sm font-semibold text-[#171614]">
                          {step.label}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[#6B6661]">{step.desc}</p>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          <PostOrderFunZone
            orderCode={order.orderCode}
            customerName={order.customerName}
          />

          {/* Details Grid */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Delivery & Courier */}
            <div className="space-y-6 lg:col-span-5">
              <section className="overflow-hidden rounded-xl border border-stone-200 bg-white">
                <div className="flex items-center justify-between border-b border-stone-100 px-5 py-4">
                  <div>
                    <h3 className="font-display text-base font-bold text-[#171614]">Live delivery route</h3>
                    <p className="mt-0.5 text-xs text-[#6B6661]">Restaurant → customer address</p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" /> Live
                  </span>
                </div>
                <div className="relative h-64 overflow-hidden bg-[#E8E7DF]">
                  <iframe
                    title="Live delivery map for Bengaluru"
                    src="https://www.openstreetmap.org/export/embed.html?bbox=77.5655%2C12.9500%2C77.6255%2C12.9900&amp;layer=mapnik&amp;marker=12.9700%2C77.5950"
                    className="h-full w-full border-0 grayscale-[15%] contrast-[1.05]"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                  <div className="delivery-agent-marker pointer-events-none absolute left-[58%] top-[52%]">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full border-4 border-white bg-[#15803D] text-white shadow-xl">
                      <Truck className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div className="absolute left-1/2 top-14 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#171614] px-2.5 py-1 text-[10px] font-bold text-white shadow-lg">
                      Arjun · 28 min
                    </div>
                  </div>
                </div>
              </section>
              <section className="rounded-xl border border-stone-200 bg-white p-6">
                <h3 className="font-display text-base font-bold text-[#171614]">
                  Delivery Partner
                </h3>
                <div className="mt-3 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-[#171614]">
                      {order.courierName}
                    </p>
                    <p className="text-xs text-[#6B6661] tabular-nums">
                      {order.courierPhone}
                    </p>
                  </div>
                  <span className="text-xs font-medium text-[#15803D]">
                    Assigned
                  </span>
                </div>

                <div className="mt-5 border-t border-stone-100 pt-4">
                  <div className="flex items-start gap-2">
                    <MapPin
                      className="mt-0.5 h-4 w-4 text-[#E84A27] shrink-0"
                      aria-hidden="true"
                    />
                    <div className="text-sm">
                      <p className="font-semibold text-[#171614]">
                        {order.address.fullName}
                      </p>
                      <p className="text-[#6B6661]">
                        {order.address.street}
                        {order.address.apartment
                          ? `, ${order.address.apartment}`
                          : ''}
                      </p>
                      <p className="text-[#6B6661]">
                        {order.address.city} {order.address.postalCode}
                      </p>
                      <p className="mt-1 text-xs text-[#6B6661] tabular-nums">
                        {order.address.phone}
                      </p>
                    </div>
                  </div>
                </div>
              </section>

              <section className="rounded-xl border border-stone-200 bg-white p-6">
                <h3 className="font-display text-base font-bold text-[#171614]">
                  Activity Timeline
                </h3>
                <ul className="mt-4 space-y-3">
                  {order.timeline
                    .slice()
                    .reverse()
                    .map((ev, idx) => (
                      <li
                        key={`${ev.status}-${idx}`}
                        className="flex items-start justify-between gap-3 text-xs"
                      >
                        <div>
                          <p className="font-semibold text-[#171614]">
                            {ev.status}
                          </p>
                          <p className="text-[#6B6661]">{ev.note}</p>
                        </div>
                        <span className="text-[#6B6661] tabular-nums shrink-0">
                          {new Date(ev.timestamp).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </li>
                    ))}
                </ul>
              </section>
            </div>

            {/* Itemized Receipt */}
            <section className="rounded-xl border border-stone-200 bg-white p-6 lg:col-span-7">
              <div className="flex items-center justify-between border-b border-stone-100 pb-4">
                <h3 className="font-display text-base font-bold text-[#171614]">
                  Order Receipt
                </h3>
                <span className="text-xs font-medium text-[#6B6661]">
                  Paid via {order.paymentMethod}
                  {order.paymentDetail ? ` (${order.paymentDetail})` : ''}
                </span>
              </div>

              <div className="mt-4 divide-y divide-stone-100">
                {order.items.map((item, idx) => (
                  <div
                    key={`${item.menuItemId}-${idx}`}
                    className="flex items-center justify-between py-3 text-sm"
                  >
                    <div>
                      <p className="font-medium text-[#171614]">
                        <span className="tabular-nums font-semibold">
                          {item.quantity}×
                        </span>{' '}
                        {item.name}
                      </p>
                      <p className="text-xs text-[#6B6661]">
                        {item.restaurantName}
                      </p>
                    </div>
                    <p className="font-semibold text-[#171614] tabular-nums">
                      ₹{(item.price * item.quantity).toFixed(0)}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-4 space-y-2 border-t border-stone-200 pt-4 text-sm">
                <div className="flex justify-between text-[#6B6661]">
                  <span>Subtotal</span>
                  <span className="tabular-nums text-[#171614]">
                    ₹{order.subtotal.toFixed(0)}
                  </span>
                </div>
                {order.discount > 0 && (
                  <div className="flex justify-between text-[#15803D]">
                    <span>Discount ({order.promoCode})</span>
                    <span className="tabular-nums">
                      -₹{order.discount.toFixed(0)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-[#6B6661]">
                  <span>Delivery fee</span>
                  <span className="tabular-nums text-[#171614]">
                    {order.deliveryFee === 0
                      ? 'Free'
                      : `₹${order.deliveryFee.toFixed(0)}`}
                  </span>
                </div>
                <div className="flex justify-between text-[#6B6661]">
                  <span>GST &amp; taxes</span>
                  <span className="tabular-nums text-[#171614]">
                    ₹{order.tax.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-stone-200 pt-3 text-base font-bold text-[#171614]">
                  <span>Total</span>
                  <span className="tabular-nums">₹{order.total.toFixed(2)}</span>
                </div>
              </div>
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
