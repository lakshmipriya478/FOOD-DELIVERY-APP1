import type {
  DeliveryAddress,
  MenuItem,
  Order,
  OrderItemSnapshot,
  OrderStatus,
  PaymentMethod,
  Restaurant,
  UserProfile,
} from '../types';

export interface AuthResponse {
  token: string;
  user: UserProfile;
}

const STATIC_CATALOG_URL = `${import.meta.env.BASE_URL}catalog.json`;
const IS_STATIC_HOST = typeof window !== 'undefined' && window.location.hostname.includes('github.io');

interface StaticCatalog {
  restaurants: Restaurant[];
  items: MenuItem[];
}

let staticCatalogPromise: Promise<StaticCatalog> | null = null;

async function getStaticCatalog(): Promise<StaticCatalog> {
  if (!staticCatalogPromise) {
    staticCatalogPromise = fetch(STATIC_CATALOG_URL).then(async (res) => {
      if (!res.ok) throw new Error('Static catalog unavailable.');
      return res.json() as Promise<StaticCatalog>;
    });
  }
  return staticCatalogPromise;
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  token?: string | null
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(path, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(
      typeof data.error === 'string' ? data.error : 'Request failed'
    );
  }
  return data as T;
}

export const api = {
  getRestaurants: async () => {
    if (IS_STATIC_HOST) {
      const catalog = await getStaticCatalog();
      return { restaurants: catalog.restaurants };
    }
    try {
      return await request<{ restaurants: Restaurant[] }>('/api/restaurants');
    } catch {
      const catalog = await getStaticCatalog();
      return { restaurants: catalog.restaurants };
    }
  },

  getMenuItems: async (params?: {
    restaurantId?: string;
    q?: string;
    category?: string;
    vegOnly?: boolean;
  }) => {
    const sp = new URLSearchParams();
    if (params?.restaurantId) sp.set('restaurantId', params.restaurantId);
    if (params?.q) sp.set('q', params.q);
    if (params?.category && params.category !== 'All')
      sp.set('category', params.category);
    if (params?.vegOnly) sp.set('vegOnly', 'true');
    const qs = sp.toString();
    if (IS_STATIC_HOST) {
      const catalog = await getStaticCatalog();
      let items = catalog.items;
      if (params?.restaurantId) {
        items = items.filter((item) => item.restaurantId === params.restaurantId);
      }
      if (params?.q) {
        const query = params.q.toLowerCase();
        items = items.filter((item) =>
          `${item.name} ${item.description} ${item.category}`
            .toLowerCase()
            .includes(query)
        );
      }
      if (params?.category && params.category !== 'All') {
        items = items.filter((item) => item.category === params.category);
      }
      if (params?.vegOnly) {
        items = items.filter((item) => item.isVeg);
      }
      return { items };
    }
    try {
      return await request<{ items: MenuItem[] }>(
        `/api/menu-items${qs ? `?${qs}` : ''}`
      );
    } catch {
      const catalog = await getStaticCatalog();
      let items = catalog.items;
      if (params?.restaurantId) {
        items = items.filter((item) => item.restaurantId === params.restaurantId);
      }
      if (params?.q) {
        const query = params.q.toLowerCase();
        items = items.filter((item) =>
          `${item.name} ${item.description} ${item.category}`
            .toLowerCase()
            .includes(query)
        );
      }
      if (params?.category && params.category !== 'All') {
        items = items.filter((item) => item.category === params.category);
      }
      if (params?.vegOnly) {
        items = items.filter((item) => item.isVeg);
      }
      return { items };
    }
  },

  signup: async (payload: {
    name: string;
    email: string;
    password: string;
    phone?: string;
    defaultAddress?: string;
  }) => {
    if (IS_STATIC_HOST) {
      const user: UserProfile = {
        id: 'demo-user',
        name: payload.name,
        email: payload.email,
        role: 'customer',
        phone: payload.phone || '',
        defaultAddress: payload.defaultAddress || '',
      };
      return { token: 'demo-static-token', user };
    }
    try {
      return await request<AuthResponse>('/api/auth/signup', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    } catch {
      const user: UserProfile = {
        id: 'demo-user',
        name: payload.name,
        email: payload.email,
        role: 'customer',
        phone: payload.phone || '',
        defaultAddress: payload.defaultAddress || '',
      };
      return { token: 'demo-static-token', user };
    }
  },

  login: async (payload: { email: string; password: string; defaultAddress?: string }) => {
    if (IS_STATIC_HOST) {
      const name = payload.email.split('@')[0] || 'Food Lover';
      const user: UserProfile = {
        id: 'demo-user',
        name: name.charAt(0).toUpperCase() + name.slice(1),
        email: payload.email,
        role: 'customer',
        phone: '',
        defaultAddress: payload.defaultAddress || '',
      };
      return { token: 'demo-static-token', user };
    }
    try {
      return await request<AuthResponse>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    } catch {
      const name = payload.email.split('@')[0] || 'Food Lover';
      const user: UserProfile = {
        id: 'demo-user',
        name: name.charAt(0).toUpperCase() + name.slice(1),
        email: payload.email,
        role: 'customer',
        phone: '',
        defaultAddress: '',
      };
      return { token: 'demo-static-token', user };
    }
  },

  getMe: (token: string) =>
    request<{ user: UserProfile }>('/api/auth/me', {}, token),

  getAdminStatus: () =>
    request<{ configured: boolean }>('/api/auth/admin-status'),

  setupAdmin: (passcode: string) =>
    request<AuthResponse>('/api/auth/admin-setup', {
      method: 'POST',
      body: JSON.stringify({ passcode }),
    }),

  unlockAdmin: (passcode: string) =>
    request<AuthResponse>('/api/auth/admin-unlock', {
      method: 'POST',
      body: JSON.stringify({ passcode }),
    }),

  placeOrder: async (
    payload: {
      items: { menuItemId: string; quantity: number }[];
      address: DeliveryAddress;
      paymentMethod: PaymentMethod;
      paymentDetail?: string;
      promoCode?: string;
    },
    token?: string | null
  ) => {
    if (IS_STATIC_HOST) {
      const catalog = await getStaticCatalog();
      const now = new Date().toISOString();
      const orderCode = `FD${Math.floor(100000 + Math.random() * 900000)}`;
      const items: OrderItemSnapshot[] = payload.items.map((entry) => {
        const item = catalog.items.find((catalogItem) => catalogItem.id === entry.menuItemId);
        const restaurant = catalog.restaurants.find((r) => r.id === item?.restaurantId);
        return {
          menuItemId: entry.menuItemId,
          restaurantId: item?.restaurantId || '',
          restaurantName: restaurant?.name || 'Food Delivery Kitchen',
          name: item?.name || 'Food item',
          price: item?.price || 0,
          quantity: entry.quantity,
          isVeg: item?.isVeg || false,
        };
      });
      const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
      const normalizedPromo = payload.promoCode?.trim().toUpperCase() ?? '';
      const discount =
        normalizedPromo === 'WELCOME10'
          ? Math.round(subtotal * 0.1 * 100) / 100
          : normalizedPromo === 'FOODIE15' && subtotal >= 499
          ? Math.round(subtotal * 0.15 * 100) / 100
          : normalizedPromo.startsWith('THANKYOU50-') && subtotal >= 499
          ? 50
          : 0;
      const afterDiscount = subtotal - discount;
      const deliveryFee =
        normalizedPromo === 'FREEDEL' || afterDiscount >= 499 ? 0 : 39;
      const tax = Math.round(afterDiscount * 0.05 * 100) / 100;
      const total = Math.round((afterDiscount + deliveryFee + tax) * 100) / 100;
      const order: Order = {
        id: `order-${orderCode}`,
        orderCode,
        userId: token ? 'demo-user' : null,
        customerName: payload.address.fullName,
        items,
        address: payload.address,
        paymentMethod: payload.paymentMethod,
        paymentDetail: payload.paymentDetail || 'Pay on arrival',
        promoCode: discount > 0 || normalizedPromo === 'FREEDEL' ? normalizedPromo : '',
        subtotal,
        discount,
        deliveryFee,
        tax,
        total,
        status: 'Confirmed',
        etaMinutes: 35,
        courierName: 'Food Express Rider',
        courierPhone: '+91 90000 00000',
        createdAt: now,
        updatedAt: now,
        timeline: [{ status: 'Confirmed', timestamp: now, note: 'Your demo order is confirmed.' }],
      };
      return { order };
    }
    try {
      return await request<{ order: Order }>(
        '/api/orders',
        {
          method: 'POST',
          body: JSON.stringify(payload),
        },
        token
      );
    } catch {
      const catalog = await getStaticCatalog();
      const now = new Date().toISOString();
      const orderCode = `FD${Math.floor(100000 + Math.random() * 900000)}`;
      const items: OrderItemSnapshot[] = payload.items.map((entry) => {
        const item = catalog.items.find((catalogItem) => catalogItem.id === entry.menuItemId);
        const restaurant = catalog.restaurants.find((r) => r.id === item?.restaurantId);
        return {
          menuItemId: entry.menuItemId,
          restaurantId: item?.restaurantId || '',
          restaurantName: restaurant?.name || 'Food Delivery Kitchen',
          name: item?.name || 'Food item',
          price: item?.price || 0,
          quantity: entry.quantity,
          isVeg: item?.isVeg || false,
        };
      });
      const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
      const normalizedPromo = payload.promoCode?.trim().toUpperCase() ?? '';
      const discount =
        normalizedPromo === 'WELCOME10'
          ? Math.round(subtotal * 0.1 * 100) / 100
          : normalizedPromo === 'FOODIE15' && subtotal >= 499
          ? Math.round(subtotal * 0.15 * 100) / 100
          : normalizedPromo.startsWith('THANKYOU50-') && subtotal >= 499
          ? 50
          : 0;
      const afterDiscount = subtotal - discount;
      const deliveryFee =
        normalizedPromo === 'FREEDEL' || afterDiscount >= 499 ? 0 : 39;
      const tax = Math.round(afterDiscount * 0.05 * 100) / 100;
      const total = Math.round((afterDiscount + deliveryFee + tax) * 100) / 100;
      const order: Order = {
        id: `order-${orderCode}`,
        orderCode,
        userId: token ? 'demo-user' : null,
        customerName: payload.address.fullName,
        items,
        address: payload.address,
        paymentMethod: payload.paymentMethod,
        paymentDetail: payload.paymentDetail || 'Pay on arrival',
        promoCode: discount > 0 || normalizedPromo === 'FREEDEL' ? normalizedPromo : '',
        subtotal,
        discount,
        deliveryFee,
        tax,
        total,
        status: 'Confirmed',
        etaMinutes: 35,
        courierName: 'Food Express Rider',
        courierPhone: '+91 90000 00000',
        createdAt: now,
        updatedAt: now,
        timeline: [{ status: 'Confirmed', timestamp: now, note: 'Your demo order is confirmed.' }],
      };
      return { order };
    }
  },

  getMyOrders: (token: string) =>
    request<{ orders: Order[] }>('/api/orders', {}, token),

  trackOrder: async (orderCode: string) => {
    if (IS_STATIC_HOST) {
      const now = Date.now();
      const elapsed = now - 0;
      const phase = elapsed % 16000;
      const status: OrderStatus =
        phase < 4000 ? 'Confirmed' :
        phase < 8000 ? 'Preparing' :
        phase < 12000 ? 'Out for Delivery' : 'Delivered';
      const staticOrder: Order = {
        id: `order-${orderCode}`,
        orderCode,
        userId: 'demo-user',
        customerName: 'Food Lover',
        items: [{ menuItemId: 'item-masala-dosa', restaurantId: 'rest-dakshin', restaurantName: 'The Rameshwaram Cafe', name: 'Ghee Roast Masala Dosa', price: 135, quantity: 1, isVeg: true }],
        address: { fullName: 'Food Lover', phone: '+91 90000 00000', street: '420 Parkview Avenue', apartment: '', city: 'Downtown Central', postalCode: '560001', instructions: 'Please call at the gate' },
        paymentMethod: 'UPI',
        paymentDetail: 'Demo UPI payment',
        promoCode: 'WELCOME10',
        subtotal: 135,
        discount: 13.5,
        deliveryFee: 39,
        tax: 6.75,
        total: 167.25,
        status,
        etaMinutes: status === 'Delivered' ? 0 : 28,
        courierName: 'Arjun Kumar',
        courierPhone: '+91 98765 43210',
        createdAt: new Date(now - 900000).toISOString(),
        updatedAt: new Date(now).toISOString(),
        timeline: [
          { status: 'Confirmed', timestamp: new Date(now - 900000).toISOString(), note: 'Restaurant confirmed the order' },
          { status: 'Preparing', timestamp: new Date(now - 600000).toISOString(), note: 'Your meal is being freshly prepared' },
          { status: 'Out for Delivery', timestamp: new Date(now - 300000).toISOString(), note: 'Arjun is on the delivery route' },
          { status: 'Delivered', timestamp: new Date(now).toISOString(), note: 'Delivered safely at your address' },
        ],
      };
      return { order: staticOrder };
    }
    return request<{ order: Order }>(
      `/api/orders/${encodeURIComponent(orderCode.trim())}`
    );
  },

  adminGetOrders: (token: string) =>
    request<{ orders: Order[] }>('/api/admin/orders', {}, token),

  adminUpdateOrderStatus: (
    orderId: string,
    status: OrderStatus,
    token: string,
    note?: string
  ) =>
    request<{ order: Order }>(
      `/api/admin/orders/${orderId}/status`,
      {
        method: 'PATCH',
        body: JSON.stringify({ status, note }),
      },
      token
    ),

  adminCreateMenuItem: (
    payload: Omit<MenuItem, 'id'>,
    token: string
  ) =>
    request<{ item: MenuItem }>(
      '/api/admin/menu-items',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      token
    ),

  adminUpdateMenuItem: (
    id: string,
    payload: Partial<MenuItem>,
    token: string
  ) =>
    request<{ item: MenuItem }>(
      `/api/admin/menu-items/${id}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
      token
    ),

  adminDeleteMenuItem: (id: string, token: string) =>
    request<{ deleted: boolean }>(
      `/api/admin/menu-items/${id}`,
      { method: 'DELETE' },
      token
    ),
};
