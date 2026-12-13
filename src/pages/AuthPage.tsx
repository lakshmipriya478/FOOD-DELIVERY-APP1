import { ArrowRight, LogOut, Package, User } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { api } from '../lib/api';
import type { Order, UserProfile } from '../types';

interface AuthPageProps {
  user: UserProfile | null;
  token: string | null;
  onAuthenticated: (token: string, user: UserProfile) => void;
  onLogout: () => void;
  onTrackOrder: (order: Order) => void;
  isLaunchGate?: boolean;
  onSkip?: () => void;
}

export function AuthPage({
  user,
  token,
  onAuthenticated,
  onLogout,
  onTrackOrder,
  isLaunchGate = false,
  onSkip,
}: AuthPageProps) {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [defaultAddress, setDefaultAddress] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [myOrders, setMyOrders] = useState<Order[]>([]);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  useEffect(() => {
    if (!user || !token || user.role === 'admin') return;
    api
      .getMyOrders(token)
      .then((res) => setMyOrders(res.orders))
      .catch(() => {});
  }, [user, token]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'login') {
        const res = await api.login({ email, password, defaultAddress });
        onAuthenticated(res.token, res.user);
      } else {
        const res = await api.signup({
          name,
          email,
          password,
          phone,
          defaultAddress,
        });
        onAuthenticated(res.token, res.user);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Authentication failed.'
      );
    } finally {
      setLoading(false);
    }
  };

  if (user && !isLaunchGate) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <div className="flex flex-col gap-4 rounded-xl border border-stone-200 bg-white p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#F3F1ED] text-[#171614]">
              <User className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-bold text-[#171614]">
                {user.name}
              </h1>
              <p className="text-sm text-[#6B6661]">
                {user.email}
                {user.phone ? ` · ${user.phone}` : ''}
              </p>
              {user.defaultAddress && (
                <p className="mt-1 text-xs text-[#6B6661]">
                  Saved Address: {user.defaultAddress}
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-2 rounded-lg border border-stone-200 px-4 py-2 text-sm font-semibold text-[#171614] hover:bg-[#F3F1ED] transition-colors cursor-pointer self-start sm:self-auto"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Sign Out
          </button>
        </div>

        <section className="mt-8">
          <h2 className="font-display text-xl font-bold text-[#171614]">
            Your Orders
          </h2>
          {myOrders.length === 0 ? (
            <div className="mt-4 rounded-xl border border-stone-200 bg-white p-8 text-center text-sm text-[#6B6661]">
              You haven&apos;t placed any orders under this account yet.
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              {myOrders.map((ord) => (
                <div
                  key={ord.id}
                  className="flex flex-col gap-3 rounded-xl border border-stone-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-start gap-3">
                    <Package
                      className="mt-0.5 h-5 w-5 text-[#E84A27] shrink-0"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="font-display text-base font-semibold text-[#171614] tabular-nums">
                        Order {ord.orderCode} · ₹{ord.total.toFixed(2)}
                      </p>
                      <p className="text-xs text-[#6B6661]">
                        {ord.items.map((i) => `${i.quantity}× ${i.name}`).join(', ')}
                      </p>
                      <p className="mt-1 text-xs font-medium text-[#15803D]">
                        Status: {ord.status}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onTrackOrder(ord)}
                    className="rounded-lg border border-[#E84A27] px-4 py-2 text-xs font-semibold text-[#E84A27] hover:bg-[#E84A27] hover:text-white transition-colors cursor-pointer self-start sm:self-auto"
                  >
                    Track Order
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    );
  }

  const formCard = (
    <div className="rounded-xl border border-stone-200 bg-white p-6 sm:p-8">
      <div className="flex rounded-lg bg-[#F3F1ED] p-1">
        <button
          type="button"
          onClick={() => {
            setMode('login');
            setError('');
          }}
          className={`flex-1 rounded-md py-2 text-sm font-semibold transition-colors cursor-pointer ${
            mode === 'login'
              ? 'bg-white text-[#171614] shadow-sm'
              : 'text-[#6B6661] hover:text-[#171614]'
          }`}
        >
          Log In
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('signup');
            setError('');
          }}
          className={`flex-1 rounded-md py-2 text-sm font-semibold transition-colors cursor-pointer ${
            mode === 'signup'
              ? 'bg-white text-[#171614] shadow-sm'
              : 'text-[#6B6661] hover:text-[#171614]'
          }`}
        >
          Sign Up
        </button>
      </div>

      <h1 className="mt-6 font-display text-2xl font-bold text-[#171614]">
        {mode === 'login'
          ? 'Sign in to Food Delivery'
          : 'Create your account'}
      </h1>
      <p className="mt-1 text-sm text-[#6B6661]">
        {mode === 'login'
          ? 'Enter any email and any dummy password to sign in and track orders.'
          : 'Create your account once for express ordering and saved addresses.'}
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        {mode === 'signup' && (
          <div>
            <label
              htmlFor="auth-name"
              className="block text-xs font-semibold text-[#171614]"
            >
              Full Name *
            </label>
            <input
              id="auth-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ananya Rao"
              className="mt-1.5 w-full rounded-lg border border-stone-200 px-3 py-2 text-sm text-[#171614] focus:border-[#E84A27] focus:outline-none"
            />
          </div>
        )}

        <div>
          <label
            htmlFor="auth-email"
            className="block text-xs font-semibold text-[#171614]"
          >
            Email Address *
          </label>
          <input
            id="auth-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="mt-1.5 w-full rounded-lg border border-stone-200 px-3 py-2 text-sm text-[#171614] focus:border-[#E84A27] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="auth-password"
            className="block text-xs font-semibold text-[#171614]"
          >
            Password *
          </label>
          <input
            id="auth-password"
            type="password"
            required
            minLength={1}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter any password (e.g. 1234)"
            className="mt-1.5 w-full rounded-lg border border-stone-200 px-3 py-2 text-sm text-[#171614] focus:border-[#E84A27] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="auth-address"
            className="block text-xs font-semibold text-[#171614]"
          >
            Delivery Address {mode === 'signup' ? '*' : ''}
          </label>
          <input
            id="auth-address"
            type="text"
            required={mode === 'signup'}
            value={defaultAddress}
            onChange={(e) => setDefaultAddress(e.target.value)}
            placeholder="420 Parkview Avenue, Downtown Central"
            className="mt-1.5 w-full rounded-lg border border-stone-200 px-3 py-2 text-sm text-[#171614] focus:border-[#E84A27] focus:outline-none"
          />
        </div>

        {mode === 'signup' && (
          <>
            <div>
              <label
                htmlFor="auth-phone"
                className="block text-xs font-semibold text-[#171614]"
              >
                Phone Number
              </label>
              <input
                id="auth-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98450 12345"
                className="mt-1.5 w-full rounded-lg border border-stone-200 px-3 py-2 text-sm text-[#171614] focus:border-[#E84A27] focus:outline-none"
              />
            </div>
          </>
        )}

        {error && (
          <p
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-[#B91C1C]"
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-[#E84A27] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#CF3D1D] disabled:opacity-60 transition-colors cursor-pointer"
        >
          {loading
            ? 'Please wait...'
            : mode === 'login'
            ? 'Sign In & Order'
            : 'Create Account & Continue'}
        </button>
      </form>
    </div>
  );

  if (isLaunchGate) {
    return (
      <div className="min-h-screen bg-[#FAF9F7] grid grid-cols-1 lg:grid-cols-12">
        {/* Left Visual Panel */}
        <div className="relative hidden lg:block lg:col-span-6 overflow-hidden bg-[#171614]">
          {!heroImgFailed && (
            <img
              src="src/assets/images/hero_culinary_spread_1796560413950.jpg"
              alt="Freshly cooked restaurant dishes arranged on a dining table"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgFailed(true)}
              className="h-full w-full object-cover"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/25" />
          <div className="absolute inset-x-0 bottom-0 p-10 text-white">
            <p className="text-sm font-semibold text-[#F97316]">
              Food Delivery · Express Dispatch
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold leading-tight text-balance">
              Hungry? Top local kitchens deliver hot meals in 25 mins.
            </h2>
            <p className="mt-3 text-sm text-stone-200">
              Biryani &amp; Bowls · Wood-Fired Pizza · Smash Burgers · South
              Indian Tiffins · Desserts &amp; Cold Brews
            </p>
          </div>
        </div>

        {/* Right Swiggy-style Sign In / Sign Up Gate */}
        <div className="flex flex-col justify-between px-4 py-6 sm:px-10 lg:col-span-6 lg:py-10">
          <div className="flex items-center justify-between">
            <span className="font-display text-xl font-bold tracking-tight text-[#171614]">
              Food Delivery
            </span>
            {onSkip && (
              <button
                type="button"
                onClick={onSkip}
                className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#171614] hover:border-[#E84A27] hover:text-[#E84A27] transition-colors cursor-pointer"
              >
                Skip for now
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="mx-auto my-8 w-full max-w-md">{formCard}</div>

          <p className="text-center text-xs text-[#6B6661]">
            Free delivery on orders ₹499+ · Use code WELCOME10 for 10% off
          </p>
        </div>
      </div>
    );
  }

  return <div className="mx-auto max-w-md px-4 py-12 sm:px-6">{formCard}</div>;
}

