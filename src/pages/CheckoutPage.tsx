import {
  ArrowLeft,
  Banknote,
  Building2,
  CheckCircle2,
  CreditCard,
  MapPin,
  Minus,
  Plus,
  Smartphone,
  Trash2,
  X,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { api } from '../lib/api';
import type {
  CartItem,
  DeliveryAddress,
  Order,
  PaymentMethod,
  UserProfile,
} from '../types';

interface CheckoutPageProps {
  items: CartItem[];
  neighborhood: string;
  user: UserProfile | null;
  token: string | null;
  onBack: () => void;
  onUpdateQty: (itemId: string, delta: number) => void;
  onRemoveItem: (itemId: string) => void;
  onOrderPlaced: (order: Order) => void;
}

const PAYMENT_OPTIONS: {
  method: PaymentMethod;
  subtitle: string;
  icon: typeof Smartphone;
}[] = [
  {
    method: 'UPI',
    subtitle: 'Instant payment via Google Pay, PhonePe, or UPI ID',
    icon: Smartphone,
  },
  {
    method: 'Credit / Debit Card',
    subtitle: 'Visa, Mastercard, RuPay, or American Express',
    icon: CreditCard,
  },
  {
    method: 'Net Banking',
    subtitle: 'Direct payment from your bank account',
    icon: Building2,
  },
  {
    method: 'Cash on Delivery',
    subtitle: 'Pay by cash or scan QR upon doorstep arrival',
    icon: Banknote,
  },
];

const OFFER_CODES = [
  { code: 'WELCOME10', label: '10% off', detail: 'Welcome offer' },
  { code: 'FOODIE15', label: '15% off', detail: 'On orders ₹499+' },
  { code: 'FREEDEL', label: 'Free delivery', detail: 'On this order' },
];

export function CheckoutPage({
  items,
  neighborhood,
  user,
  token,
  onBack,
  onUpdateQty,
  onRemoveItem,
  onOrderPlaced,
}: CheckoutPageProps) {
  const [address, setAddress] = useState<DeliveryAddress>({
    fullName: user?.name ?? '',
    phone: user?.phone ?? '',
    street: user?.defaultAddress || '',
    apartment: '',
    city: neighborhood || 'Metro City',
    postalCode: '110001',
    instructions: '',
  });

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI');
  const [upiId, setUpiId] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [bankName, setBankName] = useState('HDFC Bank');

  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState('');
  const [promoMessage, setPromoMessage] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);
  const [thankYouOpen, setThankYouOpen] = useState(false);

  const subtotal = items.reduce(
    (sum, entry) => sum + entry.menuItem.price * entry.quantity,
    0
  );
  const discount =
    appliedPromo === 'WELCOME10'
      ? Math.round(subtotal * 0.1 * 100) / 100
      : appliedPromo === 'FOODIE15' && subtotal >= 499
      ? Math.round(subtotal * 0.15 * 100) / 100
      : appliedPromo.startsWith('THANKYOU50-') && subtotal >= 499
      ? 50
      : /^GAME\d+-/.test(appliedPromo)
      ? Number(appliedPromo.match(/^GAME(\d+)-/)?.[1] ?? 0)
      : 0;
  const afterDiscount = Math.max(0, subtotal - discount);
  const deliveryFee =
    appliedPromo === 'FREEDEL' || afterDiscount >= 499 ? 0 : 39;
  const tax = Math.round(afterDiscount * 0.05 * 100) / 100;
  const total = Math.round((afterDiscount + deliveryFee + tax) * 100) / 100;

  const handleApplyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    if (!code) return;
    if (code === 'WELCOME10') {
      setAppliedPromo(code);
      setPromoMessage('WELCOME10 applied — 10% off your subtotal.');
    } else if (code === 'FOODIE15' && subtotal >= 499) {
      setAppliedPromo(code);
      setPromoMessage('FOODIE15 applied — 15% off your subtotal.');
    } else if (code === 'FREEDEL') {
      setAppliedPromo(code);
      setPromoMessage('FREEDEL applied — delivery is on us!');
    } else if (code.startsWith('THANKYOU50-') && subtotal >= 499) {
      setAppliedPromo(code);
      setPromoMessage('Thank-you gift card applied — ₹50 off!');
    } else if (/^GAME\d+-/.test(code)) {
      setAppliedPromo(code);
      setPromoMessage(
        `Game reward applied — ₹${Number(code.match(/^GAME(\d+)-/)?.[1] ?? 0)} off!`
      );
    } else {
      setAppliedPromo('');
      setPromoMessage(
        code === 'FOODIE15' || code.startsWith('THANKYOU50-')
          ? 'This offer requires a ₹499 minimum subtotal.'
          : 'Invalid code. Try WELCOME10, FOODIE15, or FREEDEL.'
      );
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (items.length === 0) {
      setError('Your cart is empty.');
      return;
    }

    let paymentDetail = 'Pay on arrival';
    if (paymentMethod === 'UPI') {
      if (!upiId.includes('@')) {
        setError('Enter a valid UPI ID (for example, alex@okaxis).');
        return;
      }
      paymentDetail = upiId.trim();
    } else if (paymentMethod === 'Credit / Debit Card') {
      const digits = cardNumber.replace(/\s+/g, '');
      if (digits.length < 12 || !cardExpiry.trim() || cardCvv.trim().length < 3) {
        setError('Enter valid card number, expiry, and CVV.');
        return;
      }
      paymentDetail = `Card ending ${digits.slice(-4)}`;
    } else if (paymentMethod === 'Net Banking') {
      paymentDetail = bankName;
    }

    setSubmitting(true);
    try {
      const { order } = await api.placeOrder(
        {
          items: items.map((entry) => ({
            menuItemId: entry.menuItem.id,
            quantity: entry.quantity,
          })),
          address,
          paymentMethod,
          paymentDetail,
          promoCode: appliedPromo,
        },
        token
      );
      setPlacedOrder(order);
      setThankYouOpen(true);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to place your order.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 text-center">
        <h1 className="font-display text-2xl font-bold text-[#171614]">
          Your cart is empty
        </h1>
        <p className="mt-2 text-sm text-[#6B6661]">
          Add items from a restaurant menu before proceeding to checkout.
        </p>
        <button
          type="button"
          onClick={onBack}
          className="mt-5 rounded-lg bg-[#E84A27] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#CF3D1D] transition-colors cursor-pointer"
        >
          Browse Menu
        </button>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 backdrop-blur-sm sm:p-6">
      <div className="relative max-h-[calc(100vh-1.5rem)] w-full max-w-6xl overflow-y-auto rounded-3xl bg-[#FAF9F7] shadow-2xl sm:max-h-[calc(100vh-3rem)]">
        <button
          type="button"
          onClick={onBack}
          className="sticky right-4 top-4 z-10 ml-auto mr-4 mt-4 flex h-9 w-9 items-center justify-center rounded-full border border-stone-200 bg-white text-[#171614] shadow-sm hover:text-[#E84A27] cursor-pointer"
          aria-label="Close checkout"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
        <div className="px-4 pb-8 sm:px-6">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm font-medium text-[#6B6661] hover:text-[#171614] transition-colors cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Continue Browsing
      </button>

      <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-[#171614]">
        Checkout
      </h1>

      <form
        onSubmit={handleSubmit}
        className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start"
      >
        {/* Left Column: Delivery Address & Payment Options */}
        <div className="space-y-8 lg:col-span-7">
          {/* Delivery Address */}
          <section className="rounded-xl border border-stone-200 bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 pb-4">
              <div className="flex items-center gap-2.5">
                <MapPin className="h-5 w-5 text-[#E84A27]" aria-hidden="true" />
                <h2 className="font-display text-lg font-bold text-[#171614]">
                  Delivery Address
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  setAddress({
                    fullName: user?.name || 'Aarav Mehta',
                    phone: user?.phone || '+91 98100 45678',
                    street: user?.defaultAddress || '420 Parkview Avenue',
                    apartment: 'Apt 4B',
                    city: neighborhood || 'Downtown Central',
                    postalCode: '110001',
                    instructions: 'Ring bell at entrance',
                  });
                  if (paymentMethod === 'UPI' && !upiId) {
                    setUpiId('demo@okaxis');
                  }
                }}
                className="rounded-lg border border-stone-200 bg-[#FAF9F7] px-3 py-1.5 text-xs font-semibold text-[#171614] hover:border-[#E84A27] hover:text-[#E84A27] transition-colors cursor-pointer"
              >
                Fill sample details
              </button>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="addr-name"
                  className="block text-xs font-semibold text-[#171614]"
                >
                  Full Name *
                </label>
                <input
                  id="addr-name"
                  type="text"
                  required
                  value={address.fullName}
                  onChange={(e) =>
                    setAddress({ ...address, fullName: e.target.value })
                  }
                  placeholder="Ananya Rao"
                  className="mt-1.5 w-full rounded-lg border border-stone-200 px-3 py-2 text-sm text-[#171614] focus:border-[#E84A27] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="addr-phone"
                  className="block text-xs font-semibold text-[#171614]"
                >
                  Phone Number *
                </label>
                <input
                  id="addr-phone"
                  type="tel"
                  required
                  value={address.phone}
                  onChange={(e) =>
                    setAddress({ ...address, phone: e.target.value })
                  }
                  placeholder="+91 98450 12345"
                  className="mt-1.5 w-full rounded-lg border border-stone-200 px-3 py-2 text-sm text-[#171614] focus:border-[#E84A27] focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="addr-street"
                  className="block text-xs font-semibold text-[#171614]"
                >
                  Street Address *
                </label>
                <input
                  id="addr-street"
                  type="text"
                  required
                  value={address.street}
                  onChange={(e) =>
                    setAddress({ ...address, street: e.target.value })
                  }
                  placeholder="420 Parkview Avenue, Suite 12"
                  className="mt-1.5 w-full rounded-lg border border-stone-200 px-3 py-2 text-sm text-[#171614] focus:border-[#E84A27] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="addr-apt"
                  className="block text-xs font-semibold text-[#171614]"
                >
                  Apartment / Floor
                </label>
                <input
                  id="addr-apt"
                  type="text"
                  value={address.apartment}
                  onChange={(e) =>
                    setAddress({ ...address, apartment: e.target.value })
                  }
                  placeholder="Flat 302, Near Metro Station"
                  className="mt-1.5 w-full rounded-lg border border-stone-200 px-3 py-2 text-sm text-[#171614] focus:border-[#E84A27] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="addr-city"
                    className="block text-xs font-semibold text-[#171614]"
                  >
                    Area / City *
                  </label>
                  <input
                    id="addr-city"
                    type="text"
                    required
                    value={address.city}
                    onChange={(e) =>
                      setAddress({ ...address, city: e.target.value })
                    }
                    className="mt-1.5 w-full rounded-lg border border-stone-200 px-3 py-2 text-sm text-[#171614] focus:border-[#E84A27] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="addr-zip"
                    className="block text-xs font-semibold text-[#171614]"
                  >
                    Postal Code *
                  </label>
                  <input
                    id="addr-zip"
                    type="text"
                    required
                    value={address.postalCode}
                    onChange={(e) =>
                      setAddress({ ...address, postalCode: e.target.value })
                    }
                    className="mt-1.5 w-full rounded-lg border border-stone-200 px-3 py-2 text-sm text-[#171614] focus:border-[#E84A27] focus:outline-none"
                  />
                </div>
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="addr-notes"
                  className="block text-xs font-semibold text-[#171614]"
                >
                  Delivery Instructions (Optional)
                </label>
                <input
                  id="addr-notes"
                  type="text"
                  value={address.instructions}
                  onChange={(e) =>
                    setAddress({ ...address, instructions: e.target.value })
                  }
                  placeholder="Ring bell twice or leave with security"
                  className="mt-1.5 w-full rounded-lg border border-stone-200 px-3 py-2 text-sm text-[#171614] focus:border-[#E84A27] focus:outline-none"
                />
              </div>
            </div>
          </section>

          {/* Payment Options */}
          <section className="rounded-xl border border-stone-200 bg-white p-6">
            <h2 className="font-display text-lg font-bold text-[#171614] border-b border-stone-100 pb-4">
              Payment Options
            </h2>

            <div className="mt-5 space-y-3">
              {PAYMENT_OPTIONS.map(({ method, subtitle, icon: Icon }) => {
                const selected = paymentMethod === method;
                return (
                  <div
                    key={method}
                    className={`rounded-xl border p-4 transition-colors ${
                      selected
                        ? 'border-[#E84A27] bg-[#FAF9F7]'
                        : 'border-stone-200 bg-white'
                    }`}
                  >
                    <label className="flex items-start gap-3 cursor-pointer">
                      <input
                        type="radio"
                        name="paymentMethod"
                        value={method}
                        checked={selected}
                        onChange={() => setPaymentMethod(method)}
                        className="mt-1 h-4 w-4 accent-[#E84A27] cursor-pointer"
                      />
                      <Icon
                        className="mt-0.5 h-5 w-5 text-[#171614] shrink-0"
                        aria-hidden="true"
                      />
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-[#171614]">
                          {method}
                        </p>
                        <p className="text-xs text-[#6B6661]">{subtitle}</p>
                      </div>
                    </label>

                    {selected && method === 'UPI' && (
                      <div className="mt-3 pl-7">
                        <label
                          htmlFor="upi-input"
                          className="block text-xs font-medium text-[#171614]"
                        >
                          Enter UPI ID
                        </label>
                        <input
                          id="upi-input"
                          type="text"
                          value={upiId}
                          onChange={(e) => setUpiId(e.target.value)}
                          placeholder="yourname@okaxis"
                          className="mt-1 w-full max-w-xs rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-[#171614] focus:border-[#E84A27] focus:outline-none"
                        />
                      </div>
                    )}

                    {selected && method === 'Credit / Debit Card' && (
                      <div className="mt-3 grid grid-cols-1 gap-3 pl-7 sm:grid-cols-3">
                        <div className="sm:col-span-3">
                          <label
                            htmlFor="card-num"
                            className="block text-xs font-medium text-[#171614]"
                          >
                            Card Number
                          </label>
                          <input
                            id="card-num"
                            type="text"
                            value={cardNumber}
                            onChange={(e) => setCardNumber(e.target.value)}
                            placeholder="4532 1800 9044 2110"
                            className="mt-1 w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-[#171614] tabular-nums focus:border-[#E84A27] focus:outline-none"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label
                            htmlFor="card-exp"
                            className="block text-xs font-medium text-[#171614]"
                          >
                            Expiry (MM/YY)
                          </label>
                          <input
                            id="card-exp"
                            type="text"
                            value={cardExpiry}
                            onChange={(e) => setCardExpiry(e.target.value)}
                            placeholder="08/29"
                            className="mt-1 w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-[#171614] tabular-nums focus:border-[#E84A27] focus:outline-none"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="card-cvv"
                            className="block text-xs font-medium text-[#171614]"
                          >
                            CVV
                          </label>
                          <input
                            id="card-cvv"
                            type="password"
                            maxLength={4}
                            value={cardCvv}
                            onChange={(e) => setCardCvv(e.target.value)}
                            placeholder="123"
                            className="mt-1 w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-[#171614] tabular-nums focus:border-[#E84A27] focus:outline-none"
                          />
                        </div>
                      </div>
                    )}

                    {selected && method === 'Net Banking' && (
                      <div className="mt-3 pl-7">
                        <label
                          htmlFor="bank-select"
                          className="block text-xs font-medium text-[#171614]"
                        >
                          Choose Bank
                        </label>
                        <select
                          id="bank-select"
                          value={bankName}
                          onChange={(e) => setBankName(e.target.value)}
                          className="mt-1 w-full max-w-xs rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-[#171614] focus:border-[#E84A27] focus:outline-none cursor-pointer"
                        >
                          <option value="HDFC Bank">HDFC Bank</option>
                          <option value="ICICI Bank">ICICI Bank</option>
                          <option value="State Bank of India">
                            State Bank of India
                          </option>
                          <option value="Axis Bank">Axis Bank</option>
                          <option value="Chase / Citi">Chase / Citi</option>
                        </select>
                      </div>
                    )}

                    {selected && method === 'Cash on Delivery' && (
                      <p className="mt-2.5 pl-7 text-xs font-medium text-[#15803D]">
                        Pay exact amount of ₹{total.toFixed(0)} upon doorstep
                        delivery. Free delivery applies automatically over ₹499.
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* Right Column: Sticky Order Summary */}
        <aside className="rounded-xl border border-stone-200 bg-white p-6 lg:sticky lg:top-24 lg:col-span-5">
          <h2 className="font-display text-lg font-bold text-[#171614] border-b border-stone-100 pb-4">
            Order Summary
          </h2>

          <div className="mt-4 divide-y divide-stone-100 max-h-72 overflow-y-auto pr-1">
            {items.map((entry) => (
              <div
                key={entry.menuItem.id}
                className="flex items-center justify-between gap-3 py-3"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-[#171614] truncate">
                    {entry.menuItem.name}
                  </p>
                  <p className="text-xs text-[#6B6661] truncate">
                    {entry.restaurantName}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <div className="inline-flex items-center rounded-md border border-stone-200">
                    <button
                      type="button"
                      onClick={() => onUpdateQty(entry.menuItem.id, -1)}
                      className="flex h-7 w-7 items-center justify-center text-[#171614] hover:bg-[#F3F1ED] cursor-pointer"
                      aria-label={`Decrease ${entry.menuItem.name}`}
                    >
                      <Minus className="h-3 w-3" aria-hidden="true" />
                    </button>
                    <span className="w-6 text-center text-xs font-semibold tabular-nums">
                      {entry.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => onUpdateQty(entry.menuItem.id, 1)}
                      className="flex h-7 w-7 items-center justify-center text-[#171614] hover:bg-[#F3F1ED] cursor-pointer"
                      aria-label={`Increase ${entry.menuItem.name}`}
                    >
                      <Plus className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </div>

                  <span className="w-16 text-right text-sm font-semibold text-[#171614] tabular-nums">
                    ₹{(entry.menuItem.price * entry.quantity).toFixed(0)}
                  </span>

                  <button
                    type="button"
                    onClick={() => onRemoveItem(entry.menuItem.id)}
                    className="p-1 text-[#6B6661] hover:text-[#B91C1C] cursor-pointer"
                    aria-label={`Remove ${entry.menuItem.name}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Promo Code */}
          <div className="mt-4 border-t border-stone-200 pt-4">
            <label
              htmlFor="promo-code"
              className="block text-xs font-semibold text-[#171614]"
            >
              Promo Code
            </label>
            <div className="mt-1.5 flex gap-2">
              <input
                id="promo-code"
                type="text"
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value)}
                placeholder="WELCOME10"
                className="flex-1 rounded-lg border border-stone-200 px-3 py-2 text-sm uppercase text-[#171614] focus:border-[#E84A27] focus:outline-none"
              />
              <button
                type="button"
                onClick={handleApplyPromo}
                className="rounded-lg border border-stone-200 bg-[#F3F1ED] px-4 py-2 text-sm font-semibold text-[#171614] hover:bg-stone-200 transition-colors cursor-pointer"
              >
                Apply
              </button>
            </div>
            {promoMessage && (
              <p
                className={`mt-1.5 text-xs ${
                  appliedPromo ? 'text-[#15803D]' : 'text-[#B91C1C]'
                }`}
              >
                {promoMessage}
              </p>
            )}
            <div className="mt-3 grid gap-2 sm:grid-cols-3">
              {OFFER_CODES.map((offer) => (
                <button
                  key={offer.code}
                  type="button"
                  onClick={() => {
                    if (offer.code === 'FOODIE15' && subtotal < 499) {
                      setPromoInput(offer.code);
                      setAppliedPromo('');
                      setPromoMessage('FOODIE15 requires a ₹499 minimum subtotal.');
                      return;
                    }
                    setPromoInput(offer.code);
                    setAppliedPromo(offer.code);
                    setPromoMessage(
                      offer.code === 'WELCOME10'
                        ? 'WELCOME10 applied — 10% off your subtotal.'
                        : offer.code === 'FOODIE15'
                        ? 'FOODIE15 applied — 15% off your subtotal.'
                        : 'FREEDEL applied — delivery is on us!'
                    );
                  }}
                  className="rounded-xl border border-stone-200 bg-[#FAF9F7] p-3 text-left hover:border-[#E84A27] transition-colors cursor-pointer"
                >
                  <span className="block text-xs font-black text-[#E84A27]">{offer.label}</span>
                  <span className="mt-1 block text-[11px] font-semibold text-[#171614]">{offer.code}</span>
                  <span className="block text-[10px] text-[#6B6661]">{offer.detail}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Bill Breakdown */}
          <div className="mt-5 space-y-2 border-t border-stone-200 pt-4 text-sm">
            <div className="flex justify-between text-[#6B6661]">
              <span>Item subtotal</span>
              <span className="tabular-nums text-[#171614]">
                ₹{subtotal.toFixed(0)}
              </span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-[#15803D]">
                <span>Promo discount ({appliedPromo})</span>
                <span className="tabular-nums">-₹{discount.toFixed(0)}</span>
              </div>
            )}
            <div className="flex justify-between text-[#6B6661]">
              <span>Delivery partner fee</span>
              <span className="tabular-nums text-[#171614]">
                {deliveryFee === 0 ? 'Free' : `₹${deliveryFee}`}
              </span>
            </div>
            <div className="flex justify-between text-[#6B6661]">
              <span>GST &amp; restaurant charges (5%)</span>
              <span className="tabular-nums text-[#171614]">
                ₹{tax.toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between border-t border-stone-200 pt-3 text-base font-bold text-[#171614]">
              <span>Total payable</span>
              <span className="tabular-nums">₹{total.toFixed(2)}</span>
            </div>
          </div>

          {error && (
            <p
              role="alert"
              className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-[#B91C1C]"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#E84A27] px-5 py-3 text-sm font-semibold text-white hover:bg-[#CF3D1D] disabled:opacity-60 transition-colors cursor-pointer"
          >
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            {submitting
              ? 'Placing Order...'
              : `Place Order · ₹${total.toFixed(2)}`}
          </button>
        </aside>
      </form>
        </div>
      </div>

      {thankYouOpen && placedOrder && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Thank you for your order"
        >
          <div className="w-full max-w-md rounded-3xl bg-white p-7 text-center shadow-2xl">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#ECF7EF] text-[#15803D]">
              <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
            </div>
            <h2 className="mt-5 font-display text-3xl font-bold text-[#171614]">
              Thank you for ordering!
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#6B6661]">
              Enjoy the food with happiness and love. Your order
              <span className="font-semibold text-[#171614]">
                {' '}
                {placedOrder.orderCode}
              </span>{' '}
              is confirmed.
            </p>
            <button
              type="button"
              onClick={() => onOrderPlaced(placedOrder)}
              className="mt-6 w-full rounded-xl bg-[#E84A27] px-5 py-3 text-sm font-semibold text-white hover:bg-[#CF3D1D] transition-colors cursor-pointer"
            >
              View order &amp; play games
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
