import {
  Check,
  Lock,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { api } from '../lib/api';
import type { MenuItem, Order, OrderStatus, Restaurant } from '../types';
import { DietaryIndicator } from '../components/FoodVisual';

interface AdminDashboardPageProps {
  restaurants: Restaurant[];
  menuItems: MenuItem[];
  adminToken: string | null;
  onAdminToken: (token: string) => void;
  onAdminLogout: () => void;
  onCatalogUpdated: () => Promise<void>;
}

const ORDER_STATUSES: OrderStatus[] = [
  'Confirmed',
  'Preparing',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
];

const CATEGORIES = [
  'Mains',
  'Burgers & Pizza',
  'Biryani & Bowls',
  'Sides & Snacks',
  'Desserts & Drinks',
];

const ARTWORK_OPTIONS: MenuItem['artworkKey'][] = [
  'pizza',
  'biryani',
  'burger',
  'ramen',
  'dosa',
  'grill',
  'dessert',
  'drink',
  'salad',
];

const STUDIO_PHOTOS: { label: string; url: string }[] = [
  { label: 'No photo (use illustration)', url: '' },
  {
    label: 'Margherita Pizza Photo',
    url: 'src/assets/images/food_margherita_pizza_1796560413841.jpg',
  },
  {
    label: 'Biryani Bowl Photo',
    url: 'src/assets/images/food_hyderabadi_biryani_1796560413913.jpg',
  },
  {
    label: 'Smash Burger Photo',
    url: 'src/assets/images/food_smash_burger_1796560415993.jpg',
  },
  {
    label: 'Tonkotsu Ramen Photo',
    url: 'src/assets/images/food_ramen_bowl_1796560415885.jpg',
  },
  {
    label: 'Masala Dosa Photo',
    url: 'src/assets/images/food_masala_dosa_1796560416134.jpg',
  },
  {
    label: 'Butter Chicken & Naan Photo',
    url: 'src/assets/images/food_butter_chicken_naan_1796561495644.jpg',
  },
  {
    label: 'DBC Chocolate Sundae Photo',
    url: 'src/assets/images/food_chocolate_sundae_1796561495593.jpg',
  },
  {
    label: 'Mexican Tacos Photo',
    url: 'src/assets/images/food_tacos_mexican_1796561496195.jpg',
  },
  {
    label: 'Tandoori Kebabs Photo',
    url: 'src/assets/images/food_tandoori_kebab_1796561497494.jpg',
  },
  {
    label: 'Filter Coffee & Lassi Photo',
    url: 'src/assets/images/food_filter_coffee_drinks_1796561497076.jpg',
  },
  {
    label: 'Mediterranean Mezze & Salad Photo',
    url: 'src/assets/images/food_mezze_salad_1796561498224.jpg',
  },
  {
    label: 'Saffron Gulab Jamun Dessert Photo',
    url: 'src/assets/images/food_gulab_jamun_dessert_1796562325332.jpg',
  },
  {
    label: 'Tiramisu & Cheesecake Photo',
    url: 'src/assets/images/food_tiramisu_cake_1796562325462.jpg',
  },
  {
    label: 'Cold Brew & Mocha Shake Photo',
    url: 'src/assets/images/food_cold_brew_shake_1796562326590.jpg',
  },
  {
    label: 'Churros & Chocolate Brownie Photo',
    url: 'src/assets/images/food_churros_brownie_1796562325830.jpg',
  },
  {
    label: 'Crispy BBQ Wings & Fries Photo',
    url: 'src/assets/images/food_crispy_wings_snacks_1796562326843.jpg',
  },
  {
    label: 'Paneer Makhani & Dal Thali Photo',
    url: 'src/assets/images/food_paneer_dal_thali_1796562325665.jpg',
  },
  {
    label: 'Culinary Spread Photo',
    url: 'src/assets/images/hero_culinary_spread_1796560413950.jpg',
  },
];

export function AdminDashboardPage({
  restaurants,
  menuItems,
  adminToken,
  onAdminToken,
  onAdminLogout,
  onCatalogUpdated,
}: AdminDashboardPageProps) {
  const [configured, setConfigured] = useState<boolean | null>(null);
  const [passcode, setPasscode] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [activeTab, setActiveTab] = useState<'orders' | 'menu'>('orders');
  const [orders, setOrders] = useState<Order[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [menuRestFilter, setMenuRestFilter] = useState<string>('All');
  const [menuSearch, setMenuSearch] = useState('');
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [actionError, setActionError] = useState('');

  // Add/Edit Menu Item modal state
  const [showItemForm, setShowItemForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formRestaurantId, setFormRestaurantId] = useState(
    restaurants[0]?.id ?? ''
  );
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState('Mains');
  const [formPrice, setFormPrice] = useState('12.50');
  const [formPrepMinutes, setFormPrepMinutes] = useState('15');
  const [formDescription, setFormDescription] = useState('');
  const [formIsVeg, setFormIsVeg] = useState(true);
  const [formIsAvailable, setFormIsAvailable] = useState(true);
  const [formArtworkKey, setFormArtworkKey] =
    useState<MenuItem['artworkKey']>('grill');
  const [formImageUrl, setFormImageUrl] = useState('');
  const [savingItem, setSavingItem] = useState(false);

  const restMap = useMemo(
    () => new Map(restaurants.map((r) => [r.id, r.name])),
    [restaurants]
  );

  useEffect(() => {
    api
      .getAdminStatus()
      .then((res) => setConfigured(res.configured))
      .catch(() => setConfigured(true));
  }, []);

  const loadOrders = async (token: string) => {
    setLoadingOrders(true);
    try {
      const res = await api.adminGetOrders(token);
      setOrders(res.orders);
      setActionError('');
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Unable to load orders.'
      );
    } finally {
      setLoadingOrders(false);
    }
  };

  useEffect(() => {
    if (adminToken) {
      loadOrders(adminToken);
    }
  }, [adminToken]);

  const handleAdminAuth = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const res = configured
        ? await api.unlockAdmin(passcode)
        : await api.setupAdmin(passcode);
      setConfigured(true);
      setPasscode('');
      onAdminToken(res.token);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Verification failed.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleUpdateStatus = async (orderId: string, status: OrderStatus) => {
    if (!adminToken) return;
    try {
      const res = await api.adminUpdateOrderStatus(orderId, status, adminToken);
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? res.order : o))
      );
      setActionError('');
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Failed to update status.'
      );
    }
  };

  const openCreateForm = () => {
    setEditingId(null);
    setFormRestaurantId(restaurants[0]?.id ?? '');
    setFormName('');
    setFormCategory('Mains');
    setFormPrice('12.50');
    setFormPrepMinutes('15');
    setFormDescription('');
    setFormIsVeg(true);
    setFormIsAvailable(true);
    setFormArtworkKey('grill');
    setFormImageUrl('');
    setShowItemForm(true);
  };

  const openEditForm = (item: MenuItem) => {
    setEditingId(item.id);
    setFormRestaurantId(item.restaurantId);
    setFormName(item.name);
    setFormCategory(item.category);
    setFormPrice(item.price.toFixed(2));
    setFormPrepMinutes(String(item.prepMinutes));
    setFormDescription(item.description);
    setFormIsVeg(item.isVeg);
    setFormIsAvailable(item.isAvailable);
    setFormArtworkKey(item.artworkKey);
    setFormImageUrl(item.imageUrl);
    setShowItemForm(true);
  };

  const handleSaveItem = async (e: FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    setSavingItem(true);
    setActionError('');
    try {
      const payload = {
        restaurantId: formRestaurantId,
        name: formName,
        description: formDescription,
        category: formCategory,
        price: Number(formPrice),
        prepMinutes: Number(formPrepMinutes),
        isVeg: formIsVeg,
        isAvailable: formIsAvailable,
        artworkKey: formArtworkKey,
        imageUrl: formImageUrl,
      };
      if (editingId) {
        await api.adminUpdateMenuItem(editingId, payload, adminToken);
      } else {
        await api.adminCreateMenuItem(payload, adminToken);
      }
      await onCatalogUpdated();
      setShowItemForm(false);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Failed to save dish.'
      );
    } finally {
      setSavingItem(false);
    }
  };

  const handleToggleAvailability = async (item: MenuItem) => {
    if (!adminToken) return;
    try {
      await api.adminUpdateMenuItem(
        item.id,
        { isAvailable: !item.isAvailable },
        adminToken
      );
      await onCatalogUpdated();
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Failed to update availability.'
      );
    }
  };

  const handleDeleteItem = async (itemId: string) => {
    if (!adminToken) return;
    try {
      await api.adminDeleteMenuItem(itemId, adminToken);
      await onCatalogUpdated();
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Failed to delete item.'
      );
    }
  };

  // Unauthenticated Admin Gate
  if (!adminToken) {
    return (
      <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
        <div className="rounded-xl border border-stone-200 bg-white p-6 sm:p-8">
          <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#F3F1ED] text-[#E84A27]">
            <Lock className="h-5 w-5" aria-hidden="true" />
          </div>

          <h1 className="mt-4 font-display text-2xl font-bold text-[#171614]">
            {configured === false
              ? 'Set Up Admin Access'
              : 'Admin Dashboard Sign In'}
          </h1>
          <p className="mt-1.5 text-sm text-[#6B6661]">
            {configured === false
              ? 'Create an admin passcode to protect menu and order management.'
              : 'Enter the store administrator passcode to manage dishes and live orders.'}
          </p>

          <form onSubmit={handleAdminAuth} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="admin-passcode"
                className="block text-xs font-semibold text-[#171614]"
              >
                {configured === false ? 'New Admin Passcode' : 'Admin Passcode'}
              </label>
              <input
                id="admin-passcode"
                type="password"
                required
                minLength={4}
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder="Minimum 4 characters"
                className="mt-1.5 w-full rounded-lg border border-stone-200 px-3 py-2.5 text-sm text-[#171614] focus:border-[#E84A27] focus:outline-none"
              />
            </div>

            {authError && (
              <p
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-[#B91C1C]"
              >
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={authLoading || configured === null}
              className="w-full rounded-lg bg-[#E84A27] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#CF3D1D] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {authLoading
                ? 'Verifying...'
                : configured === false
                ? 'Save Passcode & Enter'
                : 'Unlock Admin Dashboard'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const totalRevenue = orders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((sum, o) => sum + o.total, 0);
  const activeOrdersCount = orders.filter(
    (o) =>
      o.status === 'Confirmed' ||
      o.status === 'Preparing' ||
      o.status === 'Out for Delivery'
  ).length;

  const visibleOrders = orders.filter(
    (o) => statusFilter === 'All' || o.status === statusFilter
  );

  const visibleMenuItems = menuItems.filter((item) => {
    if (menuRestFilter !== 'All' && item.restaurantId !== menuRestFilter) {
      return false;
    }
    const q = menuSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      item.name.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q)
    );
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-stone-200 pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-[#171614]">
            Admin Dashboard
          </h1>
          <p className="mt-1 text-sm text-[#6B6661]">
            Manage restaurant food items, availability, and live customer
            orders.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => loadOrders(adminToken)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3.5 py-2 text-sm font-medium text-[#171614] hover:bg-[#F3F1ED] transition-colors cursor-pointer"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Refresh
          </button>
          <button
            type="button"
            onClick={onAdminLogout}
            className="rounded-lg border border-stone-200 bg-white px-3.5 py-2 text-sm font-medium text-[#6B6661] hover:text-[#171614] hover:bg-[#F3F1ED] transition-colors cursor-pointer"
          >
            Lock Admin
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-stone-200 bg-white p-4">
          <p className="text-xs text-[#6B6661]">Total Revenue</p>
          <p className="mt-1 font-display text-2xl font-bold text-[#171614] tabular-nums">
            ₹{totalRevenue.toFixed(0)}
          </p>
        </div>
        <div className="rounded-xl border border-stone-200 bg-white p-4">
          <p className="text-xs text-[#6B6661]">Active Orders</p>
          <p className="mt-1 font-display text-2xl font-bold text-[#E84A27] tabular-nums">
            {activeOrdersCount}
          </p>
        </div>
        <div className="rounded-xl border border-stone-200 bg-white p-4">
          <p className="text-xs text-[#6B6661]">Total Orders</p>
          <p className="mt-1 font-display text-2xl font-bold text-[#171614] tabular-nums">
            {orders.length}
          </p>
        </div>
        <div className="rounded-xl border border-stone-200 bg-white p-4">
          <p className="text-xs text-[#6B6661]">Menu Dishes</p>
          <p className="mt-1 font-display text-2xl font-bold text-[#171614] tabular-nums">
            {menuItems.length}
          </p>
        </div>
      </div>

      {actionError && (
        <div
          role="alert"
          className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-[#B91C1C]"
        >
          {actionError}
        </div>
      )}

      {/* Workspace Tabs */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 pb-4">
        <div className="inline-flex rounded-lg bg-[#F3F1ED] p-1">
          <button
            type="button"
            onClick={() => setActiveTab('orders')}
            className={`rounded-md px-4 py-2 text-sm font-semibold transition-colors cursor-pointer ${
              activeTab === 'orders'
                ? 'bg-white text-[#171614] shadow-sm'
                : 'text-[#6B6661] hover:text-[#171614]'
            }`}
          >
            Manage Orders
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('menu')}
            className={`rounded-md px-4 py-2 text-sm font-semibold transition-colors cursor-pointer ${
              activeTab === 'menu'
                ? 'bg-white text-[#171614] shadow-sm'
                : 'text-[#6B6661] hover:text-[#171614]'
            }`}
          >
            Manage Food Items
          </button>
        </div>

        {activeTab === 'menu' && (
          <button
            type="button"
            onClick={openCreateForm}
            className="inline-flex items-center gap-2 rounded-lg bg-[#E84A27] px-4 py-2 text-sm font-semibold text-white hover:bg-[#CF3D1D] transition-colors cursor-pointer"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add Food Item
          </button>
        )}
      </div>

      {/* Orders Tab */}
      {activeTab === 'orders' && (
        <div className="mt-6">
          <div className="flex flex-wrap items-center gap-2">
            {['All', ...ORDER_STATUSES].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  statusFilter === st
                    ? 'bg-[#171614] text-white'
                    : 'bg-[#F3F1ED] text-[#171614] hover:bg-stone-200'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          {loadingOrders ? (
            <p className="mt-6 text-sm text-[#6B6661]">Loading orders...</p>
          ) : visibleOrders.length === 0 ? (
            <div className="mt-6 rounded-xl border border-stone-200 bg-white p-8 text-center text-sm text-[#6B6661]">
              No orders in this status.
            </div>
          ) : (
            <div className="mt-6 space-y-4">
              {visibleOrders.map((ord) => (
                <div
                  key={ord.id}
                  className="rounded-xl border border-stone-200 bg-white p-5"
                >
                  <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B6661]">
                        <span className="font-display text-base font-bold text-[#171614] tabular-nums">
                          {ord.orderCode}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{ord.customerName}</span>
                        <span aria-hidden="true">·</span>
                        <span>{ord.paymentMethod}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums font-semibold text-[#171614]">
                          ₹{ord.total.toFixed(2)}
                        </span>
                      </div>

                      <p className="mt-2 text-sm text-[#171614]">
                        {ord.items
                          .map((i) => `${i.quantity}× ${i.name}`)
                          .join(', ')}
                      </p>

                      <p className="mt-1 text-xs text-[#6B6661]">
                        Deliver to: {ord.address.street}
                        {ord.address.apartment
                          ? `, ${ord.address.apartment}`
                          : ''}
                        , {ord.address.city} {ord.address.postalCode} ·{' '}
                        {ord.address.phone}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <label
                        htmlFor={`status-${ord.id}`}
                        className="text-xs font-medium text-[#6B6661]"
                      >
                        Status:
                      </label>
                      <select
                        id={`status-${ord.id}`}
                        value={ord.status}
                        onChange={(e) =>
                          handleUpdateStatus(
                            ord.id,
                            e.target.value as OrderStatus
                          )
                        }
                        className="rounded-lg border border-stone-200 bg-[#FAF9F7] px-3 py-2 text-sm font-semibold text-[#171614] focus:border-[#E84A27] focus:outline-none cursor-pointer"
                      >
                        {ORDER_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Food Items Tab */}
      {activeTab === 'menu' && (
        <div className="mt-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <input
              type="text"
              value={menuSearch}
              onChange={(e) => setMenuSearch(e.target.value)}
              placeholder="Filter dishes by name..."
              className="w-full rounded-lg border border-stone-200 bg-white px-3.5 py-2 text-sm text-[#171614] focus:border-[#E84A27] focus:outline-none sm:w-64"
            />
            <select
              value={menuRestFilter}
              onChange={(e) => setMenuRestFilter(e.target.value)}
              className="rounded-lg border border-stone-200 bg-white px-3.5 py-2 text-sm font-medium text-[#171614] focus:border-[#E84A27] focus:outline-none cursor-pointer"
            >
              <option value="All">All Restaurants</option>
              {restaurants.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
          </div>

          <div className="mt-5 overflow-x-auto rounded-xl border border-stone-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-stone-200 bg-[#FAF9F7] text-xs font-semibold text-[#6B6661]">
                <tr>
                  <th className="px-4 py-3">Dish</th>
                  <th className="px-4 py-3">Restaurant</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Availability</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {visibleMenuItems.map((item) => (
                  <tr key={item.id} className="hover:bg-[#FAF9F7]">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-[#171614]">
                        {item.name}
                      </p>
                      <div className="mt-0.5">
                        <DietaryIndicator isVeg={item.isVeg} />
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[#6B6661]">
                      {restMap.get(item.restaurantId) ?? 'Kitchen'}
                    </td>
                    <td className="px-4 py-3 text-[#6B6661]">
                      {item.category}
                    </td>
                    <td className="px-4 py-3 font-semibold text-[#171614] tabular-nums">
                      ₹{item.price.toFixed(0)}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => handleToggleAvailability(item)}
                        className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                          item.isAvailable
                            ? 'border-emerald-200 bg-emerald-50 text-[#15803D]'
                            : 'border-stone-200 bg-stone-100 text-[#6B6661]'
                        }`}
                      >
                        {item.isAvailable && (
                          <Check className="h-3 w-3" aria-hidden="true" />
                        )}
                        {item.isAvailable ? 'Available' : 'Sold Out'}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEditForm(item)}
                          className="rounded-lg p-2 text-[#6B6661] hover:bg-[#F3F1ED] hover:text-[#171614] cursor-pointer"
                          aria-label={`Edit ${item.name}`}
                        >
                          <Pencil className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteItem(item.id)}
                          className="rounded-lg p-2 text-[#6B6661] hover:bg-red-50 hover:text-[#B91C1C] cursor-pointer"
                          aria-label={`Delete ${item.name}`}
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add/Edit Food Item Modal */}
      {showItemForm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={editingId ? 'Edit Food Item' : 'Add Food Item'}
        >
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-stone-200 pb-3">
              <h2 className="font-display text-xl font-bold text-[#171614]">
                {editingId ? 'Edit Food Item' : 'Add New Food Item'}
              </h2>
              <button
                type="button"
                onClick={() => setShowItemForm(false)}
                className="rounded-lg p-1.5 text-[#6B6661] hover:bg-[#F3F1ED] cursor-pointer"
                aria-label="Close modal"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSaveItem} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="item-rest"
                  className="block text-xs font-semibold text-[#171614]"
                >
                  Restaurant *
                </label>
                <select
                  id="item-rest"
                  value={formRestaurantId}
                  onChange={(e) => setFormRestaurantId(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-[#171614] focus:border-[#E84A27] focus:outline-none"
                >
                  {restaurants.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="item-name"
                  className="block text-xs font-semibold text-[#171614]"
                >
                  Dish Name *
                </label>
                <input
                  id="item-name"
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="Wood-Fired Pesto Burrata Pizza"
                  className="mt-1.5 w-full rounded-lg border border-stone-200 px-3 py-2 text-sm text-[#171614] focus:border-[#E84A27] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="item-cat"
                    className="block text-xs font-semibold text-[#171614]"
                  >
                    Category *
                  </label>
                  <select
                    id="item-cat"
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-[#171614] focus:border-[#E84A27] focus:outline-none"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="item-price"
                    className="block text-xs font-semibold text-[#171614]"
                  >
                    Price (₹) *
                  </label>
                  <input
                    id="item-price"
                    type="number"
                    step="1"
                    min="1"
                    required
                    value={formPrice}
                    onChange={(e) => setFormPrice(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-stone-200 px-3 py-2 text-sm text-[#171614] tabular-nums focus:border-[#E84A27] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="item-prep"
                    className="block text-xs font-semibold text-[#171614]"
                  >
                    Prep Time (mins)
                  </label>
                  <input
                    id="item-prep"
                    type="number"
                    min="5"
                    max="90"
                    value={formPrepMinutes}
                    onChange={(e) => setFormPrepMinutes(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-stone-200 px-3 py-2 text-sm text-[#171614] tabular-nums focus:border-[#E84A27] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="item-artwork"
                    className="block text-xs font-semibold text-[#171614]"
                  >
                    Illustration Style
                  </label>
                  <select
                    id="item-artwork"
                    value={formArtworkKey}
                    onChange={(e) =>
                      setFormArtworkKey(
                        e.target.value as MenuItem['artworkKey']
                      )
                    }
                    className="mt-1.5 w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-[#171614] focus:border-[#E84A27] focus:outline-none"
                  >
                    {ARTWORK_OPTIONS.map((k) => (
                      <option key={k} value={k}>
                        {k}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="item-photo"
                  className="block text-xs font-semibold text-[#171614]"
                >
                  Photo Preset
                </label>
                <select
                  id="item-photo"
                  value={formImageUrl}
                  onChange={(e) => setFormImageUrl(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-[#171614] focus:border-[#E84A27] focus:outline-none"
                >
                  {STUDIO_PHOTOS.map((p) => (
                    <option key={p.label} value={p.url}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="item-desc"
                  className="block text-xs font-semibold text-[#171614]"
                >
                  Description
                </label>
                <textarea
                  id="item-desc"
                  rows={2}
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Describe ingredients and flavor notes..."
                  className="mt-1.5 w-full rounded-lg border border-stone-200 px-3 py-2 text-sm text-[#171614] focus:border-[#E84A27] focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-6">
                <label className="inline-flex items-center gap-2 text-sm font-medium text-[#171614] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formIsVeg}
                    onChange={(e) => setFormIsVeg(e.target.checked)}
                    className="h-4 w-4 accent-[#15803D] cursor-pointer"
                  />
                  Vegetarian Dish
                </label>
                <label className="inline-flex items-center gap-2 text-sm font-medium text-[#171614] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formIsAvailable}
                    onChange={(e) => setFormIsAvailable(e.target.checked)}
                    className="h-4 w-4 accent-[#E84A27] cursor-pointer"
                  />
                  In Stock
                </label>
              </div>

              <div className="flex justify-end gap-3 border-t border-stone-200 pt-4">
                <button
                  type="button"
                  onClick={() => setShowItemForm(false)}
                  className="rounded-lg border border-stone-200 px-4 py-2 text-sm font-semibold text-[#171614] hover:bg-[#F3F1ED] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingItem}
                  className="rounded-lg bg-[#E84A27] px-5 py-2 text-sm font-semibold text-white hover:bg-[#CF3D1D] disabled:opacity-60 cursor-pointer"
                >
                  {savingItem
                    ? 'Saving...'
                    : editingId
                    ? 'Save Changes'
                    : 'Create Dish'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

