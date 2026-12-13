import 'dotenv/config';
import express, { Request, Response, NextFunction } from 'express';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { createServer as createViteServer } from 'vite';
import {
  addMenuItem,
  createOrder,
  createUser,
  deleteMenuItem,
  findMenuItem,
  findOrderByCode,
  findRestaurant,
  findUserByEmail,
  findUserById,
  getMenuItems,
  getOrders,
  getOrdersForUser,
  getRestaurants,
  hashSecret,
  isAdminConfigured,
  setupInitialAdminPasscode,
  updateMenuItem,
  updateOrderStatus,
  updateUserAddress,
  verifyAdminPasscode,
  verifySecret,
} from './server/store';
import type {
  DeliveryAddress,
  Order,
  OrderItemSnapshot,
  OrderStatus,
  PaymentMethod,
  UserRole,
} from './src/types';

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD =
  process.env.NODE_ENV === 'production' || process.argv.includes('--prod');
const SESSION_SECRET =
  process.env.SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');

interface TokenPayload {
  sub: string;
  role: UserRole;
  name: string;
  email: string;
  exp: number;
}

interface AuthedRequest extends Request {
  auth?: TokenPayload;
}

function signToken(payload: Omit<TokenPayload, 'exp'>): string {
  const fullPayload: TokenPayload = {
    ...payload,
    exp: Date.now() + 1000 * 60 * 60 * 24 * 7,
  };
  const body = Buffer.from(JSON.stringify(fullPayload)).toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(body)
    .digest('base64url');
  return `${body}.${sig}`;
}

function verifyToken(token: string): TokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [body, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(body)
    .digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(
      Buffer.from(body, 'base64url').toString('utf8')
    ) as TokenPayload;
    if (parsed.exp < Date.now()) return null;
    return parsed;
  } catch {
    return null;
  }
}

function extractAuth(req: AuthedRequest, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (header && header.startsWith('Bearer ')) {
    const token = header.slice(7).trim();
    const payload = verifyToken(token);
    if (payload) {
      req.auth = payload;
    }
  }
  next();
}

function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  if (!req.auth) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }
  next();
}

function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction) {
  if (!req.auth || req.auth.role !== 'admin') {
    res.status(403).json({ error: 'Admin access required' });
    return;
  }
  next();
}

function isSafeImageUrl(url: string): boolean {
  if (!url) return true;
  if (url.startsWith('src/assets/')) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

const VALID_PAYMENT_METHODS: PaymentMethod[] = [
  'UPI',
  'Credit / Debit Card',
  'Net Banking',
  'Cash on Delivery',
];

const VALID_STATUSES: OrderStatus[] = [
  'Confirmed',
  'Preparing',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
];

const VALID_ARTWORK_KEYS = [
  'pizza',
  'biryani',
  'burger',
  'ramen',
  'dosa',
  'grill',
  'dessert',
  'drink',
  'salad',
] as const;

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));
  app.use(extractAuth);

  // Health
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // Public Catalog
  app.get('/api/restaurants', (_req, res) => {
    res.json({ restaurants: getRestaurants() });
  });

  app.get('/api/menu-items', (req, res) => {
    const restaurantId =
      typeof req.query.restaurantId === 'string' ? req.query.restaurantId : '';
    const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
    const category =
      typeof req.query.category === 'string' ? req.query.category : '';
    const vegOnly = req.query.vegOnly === 'true';

    const restaurants = getRestaurants();
    const restMap = new Map(restaurants.map((r) => [r.id, r]));

    let items = getMenuItems();
    if (restaurantId) {
      items = items.filter((item) => item.restaurantId === restaurantId);
    }
    if (category && category !== 'All') {
      items = items.filter((item) => item.category === category);
    }
    if (vegOnly) {
      items = items.filter((item) => item.isVeg);
    }
    if (q) {
      items = items.filter((item) => {
        const restName = restMap.get(item.restaurantId)?.name.toLowerCase() ?? '';
        const cuisine = restMap.get(item.restaurantId)?.cuisine.toLowerCase() ?? '';
        return (
          item.name.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q) ||
          restName.includes(q) ||
          cuisine.includes(q)
        );
      });
    }
    res.json({ items });
  });

  // Auth Routes
  app.post('/api/auth/signup', (req, res) => {
    const { name, email, password, phone, defaultAddress } = req.body ?? {};
    if (
      typeof name !== 'string' ||
      name.trim().length < 2 ||
      typeof email !== 'string' ||
      !email.includes('@') ||
      typeof password !== 'string' ||
      password.trim().length < 1
    ) {
      res.status(400).json({
        error: 'Provide a valid name, email address, and password.',
      });
      return;
    }
    if (findUserByEmail(email)) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }

    const user = createUser({
      id: `usr-${crypto.randomUUID().slice(0, 8)}`,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      passwordHash: hashSecret(password),
      role: 'customer',
      phone: typeof phone === 'string' ? phone.trim() : '',
      defaultAddress:
        typeof defaultAddress === 'string' ? defaultAddress.trim() : '',
      createdAt: new Date().toISOString(),
    });

    const token = signToken({
      sub: user.id,
      role: user.role,
      name: user.name,
      email: user.email,
    });

    res.status(201).json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        defaultAddress: user.defaultAddress,
      },
    });
  });

  app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body ?? {};
    if (
      typeof email !== 'string' ||
      !email.trim().includes('@') ||
      typeof password !== 'string' ||
      password.trim().length < 1
    ) {
      res.status(400).json({ error: 'Enter a valid email address and password.' });
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();
    let user = findUserByEmail(normalizedEmail);

    if (user && user.role === 'admin') {
      if (!verifySecret(password, user.passwordHash)) {
        res.status(401).json({ error: 'Invalid credentials.' });
        return;
      }
    } else if (!user) {
      const localPart = normalizedEmail.split('@')[0] || 'Guest';
      const derivedName =
        localPart
          .replace(/[._-]+/g, ' ')
          .replace(/\d+/g, '')
          .trim()
          .split(/\s+/)
          .filter(Boolean)
          .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
          .join(' ') || 'Foodie Guest';

      user = createUser({
        id: `usr-${crypto.randomUUID().slice(0, 8)}`,
        name: derivedName,
        email: normalizedEmail,
        passwordHash: hashSecret(password),
        role: 'customer',
        phone: '',
        defaultAddress: '',
        createdAt: new Date().toISOString(),
      });
    }

    const token = signToken({
      sub: user.id,
      role: user.role,
      name: user.name,
      email: user.email,
    });

    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        defaultAddress: user.defaultAddress,
      },
    });
  });

  app.get('/api/auth/me', requireAuth, (req: AuthedRequest, res) => {
    if (req.auth!.role === 'admin' && req.auth!.sub === 'admin-session') {
      res.json({
        user: {
          id: 'admin-session',
          name: 'Store Administrator',
          email: 'admin@fooddelivery.local',
          role: 'admin',
          phone: '',
          defaultAddress: '',
        },
      });
      return;
    }
    const user = findUserById(req.auth!.sub);
    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }
    res.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: req.auth!.role,
        phone: user.phone,
        defaultAddress: user.defaultAddress,
      },
    });
  });

  // Admin Passcode Status / First-Run Setup / Unlock
  app.get('/api/auth/admin-status', (_req, res) => {
    res.json({ configured: isAdminConfigured() });
  });

  app.post('/api/auth/admin-setup', (req, res) => {
    const { passcode } = req.body ?? {};
    if (typeof passcode !== 'string' || passcode.trim().length < 4) {
      res
        .status(400)
        .json({ error: 'Choose an admin passcode of at least 4 characters.' });
      return;
    }
    const ok = setupInitialAdminPasscode(passcode.trim());
    if (!ok) {
      res.status(409).json({
        error: 'Admin passcode is already configured. Please sign in with it.',
      });
      return;
    }
    const token = signToken({
      sub: 'admin-session',
      role: 'admin',
      name: 'Store Administrator',
      email: 'admin@fooddelivery.local',
    });
    res.status(201).json({
      token,
      user: {
        id: 'admin-session',
        name: 'Store Administrator',
        email: 'admin@fooddelivery.local',
        role: 'admin',
        phone: '',
        defaultAddress: '',
      },
    });
  });

  app.post('/api/auth/admin-unlock', (req, res) => {
    const { passcode } = req.body ?? {};
    if (typeof passcode !== 'string' || !passcode.trim()) {
      res.status(400).json({ error: 'Admin passcode is required.' });
      return;
    }
    if (!verifyAdminPasscode(passcode.trim())) {
      res.status(401).json({ error: 'Incorrect admin passcode.' });
      return;
    }
    const token = signToken({
      sub: 'admin-session',
      role: 'admin',
      name: 'Store Administrator',
      email: 'admin@fooddelivery.local',
    });
    res.json({
      token,
      user: {
        id: 'admin-session',
        name: 'Store Administrator',
        email: 'admin@fooddelivery.local',
        role: 'admin',
        phone: '',
        defaultAddress: '',
      },
    });
  });

  // Customer Orders & Checkout
  app.post('/api/orders', (req: AuthedRequest, res) => {
    const { items, address, paymentMethod, paymentDetail, promoCode } =
      req.body ?? {};

    if (!Array.isArray(items) || items.length === 0) {
      res.status(400).json({ error: 'Your cart is empty.' });
      return;
    }
    if (!VALID_PAYMENT_METHODS.includes(paymentMethod)) {
      res.status(400).json({ error: 'Select a valid payment option.' });
      return;
    }
    const addr = address as Partial<DeliveryAddress> | undefined;
    if (
      !addr ||
      typeof addr.fullName !== 'string' ||
      addr.fullName.trim().length < 2 ||
      typeof addr.phone !== 'string' ||
      addr.phone.trim().length < 6 ||
      typeof addr.street !== 'string' ||
      addr.street.trim().length < 3 ||
      typeof addr.city !== 'string' ||
      addr.city.trim().length < 2 ||
      typeof addr.postalCode !== 'string' ||
      addr.postalCode.trim().length < 3
    ) {
      res
        .status(400)
        .json({ error: 'Complete all required delivery address fields.' });
      return;
    }

    const snapshots: OrderItemSnapshot[] = [];
    let subtotal = 0;

    for (const entry of items) {
      const menuItemId = typeof entry?.menuItemId === 'string' ? entry.menuItemId : '';
      const qty = Number(entry?.quantity);
      if (!menuItemId || !Number.isInteger(qty) || qty < 1 || qty > 50) {
        res.status(400).json({ error: 'Invalid item quantity in cart.' });
        return;
      }
      const catalogItem = findMenuItem(menuItemId);
      if (!catalogItem || !catalogItem.isAvailable) {
        res.status(400).json({
          error: `Item "${catalogItem?.name ?? menuItemId}" is currently unavailable.`,
        });
        return;
      }
      const restaurant = findRestaurant(catalogItem.restaurantId);
      snapshots.push({
        menuItemId: catalogItem.id,
        restaurantId: catalogItem.restaurantId,
        restaurantName: restaurant?.name ?? 'Partner Kitchen',
        name: catalogItem.name,
        price: catalogItem.price,
        quantity: qty,
        isVeg: catalogItem.isVeg,
      });
      subtotal += catalogItem.price * qty;
    }

    subtotal = Math.round(subtotal * 100) / 100;
    const normalizedPromo =
      typeof promoCode === 'string' ? promoCode.trim().toUpperCase() : '';
    const discount =
      normalizedPromo === 'WELCOME10'
        ? Math.round(subtotal * 0.1 * 100) / 100
        : normalizedPromo === 'FOODIE15' && subtotal >= 499
        ? Math.round(subtotal * 0.15 * 100) / 100
        : normalizedPromo.startsWith('THANKYOU50-') && subtotal >= 499
        ? 50
        : 0;
    const afterDiscount = Math.max(0, subtotal - discount);
    const deliveryFee =
      normalizedPromo === 'FREEDEL' || afterDiscount >= 499 ? 0 : 39;
    const tax = Math.round(afterDiscount * 0.05 * 100) / 100;
    const total = Math.round((afterDiscount + deliveryFee + tax) * 100) / 100;

    const cleanAddress: DeliveryAddress = {
      fullName: addr.fullName.trim(),
      phone: addr.phone.trim(),
      street: addr.street.trim(),
      apartment: typeof addr.apartment === 'string' ? addr.apartment.trim() : '',
      city: addr.city.trim(),
      postalCode: addr.postalCode.trim(),
      instructions:
        typeof addr.instructions === 'string' ? addr.instructions.trim() : '',
    };

    const couriers = [
      { name: 'Karthik Gowda', phone: '+91 98451 11204' },
      { name: 'Manjunath Rao', phone: '+91 97402 88319' },
      { name: 'Rohan Kulkarni', phone: '+91 99001 44210' },
      { name: 'Suresh Nair', phone: '+91 96119 30452' },
    ];
    const courier = couriers[Math.floor(Math.random() * couriers.length)];
    const orderCode = `FD-${Math.floor(1100 + Math.random() * 8800)}`;
    const ts = new Date().toISOString();

    const order: Order = {
      id: `ord-${crypto.randomUUID().slice(0, 8)}`,
      orderCode,
      userId: req.auth?.sub && req.auth.sub !== 'admin-session' ? req.auth.sub : null,
      customerName: cleanAddress.fullName,
      items: snapshots,
      address: cleanAddress,
      paymentMethod,
      paymentDetail:
        typeof paymentDetail === 'string' ? paymentDetail.trim().slice(0, 48) : '',
      promoCode:
        discount > 0 || normalizedPromo === 'FREEDEL' ? normalizedPromo : '',
      subtotal,
      discount,
      deliveryFee,
      tax,
      total,
      status: 'Confirmed',
      etaMinutes: 28,
      courierName: courier.name,
      courierPhone: courier.phone,
      createdAt: ts,
      updatedAt: ts,
      timeline: [
        {
          status: 'Confirmed',
          timestamp: ts,
          note: `Order placed via ${paymentMethod} and sent to kitchen.`,
        },
      ],
    };

    createOrder(order);

    if (req.auth?.sub && req.auth.sub !== 'admin-session') {
      const formattedAddr = [
        cleanAddress.street,
        cleanAddress.apartment,
        cleanAddress.city,
        cleanAddress.postalCode,
      ]
        .filter(Boolean)
        .join(', ');
      updateUserAddress(req.auth.sub, formattedAddr, cleanAddress.phone);
    }

    res.status(201).json({ order });
  });

  app.get('/api/orders', requireAuth, (req: AuthedRequest, res) => {
    if (req.auth!.role === 'admin') {
      res.json({ orders: getOrders() });
      return;
    }
    res.json({ orders: getOrdersForUser(req.auth!.sub) });
  });

  app.get('/api/orders/:orderCode', (req, res) => {
    const order = findOrderByCode(req.params.orderCode);
    if (!order) {
      res.status(404).json({ error: 'No order found with that tracking ID.' });
      return;
    }
    res.json({ order });
  });

  // Admin Protected Routes
  app.get('/api/admin/orders', requireAdmin, (_req, res) => {
    res.json({ orders: getOrders() });
  });

  app.patch('/api/admin/orders/:id/status', requireAdmin, (req, res) => {
    const { status, note } = req.body ?? {};
    if (!VALID_STATUSES.includes(status)) {
      res.status(400).json({ error: 'Invalid order status.' });
      return;
    }
    const defaultNotes: Record<OrderStatus, string> = {
      Confirmed: 'Order confirmed by restaurant partner.',
      Preparing: 'Kitchen is freshly cooking and packing your meal.',
      'Out for Delivery': 'Delivery partner picked up your order and is en route.',
      Delivered: 'Order delivered at your doorstep. Enjoy your meal!',
      Cancelled: 'Order cancelled by store administrator.',
    };
    const updated = updateOrderStatus(
      req.params.id,
      status,
      typeof note === 'string' && note.trim() ? note.trim() : defaultNotes[status as OrderStatus]
    );
    if (!updated) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    res.json({ order: updated });
  });

  app.post('/api/admin/menu-items', requireAdmin, (req, res) => {
    const {
      restaurantId,
      name,
      description,
      category,
      price,
      isVeg,
      isAvailable,
      imageUrl,
      artworkKey,
      prepMinutes,
    } = req.body ?? {};

    if (
      typeof restaurantId !== 'string' ||
      !findRestaurant(restaurantId) ||
      typeof name !== 'string' ||
      name.trim().length < 2 ||
      typeof description !== 'string' ||
      typeof category !== 'string' ||
      !Number.isFinite(Number(price)) ||
      Number(price) <= 0
    ) {
      res.status(400).json({
        error: 'Provide valid restaurant, dish name, category, and positive price.',
      });
      return;
    }

    const cleanUrl = typeof imageUrl === 'string' ? imageUrl.trim() : '';
    if (!isSafeImageUrl(cleanUrl)) {
      res.status(400).json({ error: 'Image URL must be an http/https URL or local asset.' });
      return;
    }

    const validArtwork = VALID_ARTWORK_KEYS.includes(artworkKey)
      ? artworkKey
      : 'grill';

    const created = addMenuItem({
      id: `item-${crypto.randomUUID().slice(0, 8)}`,
      restaurantId,
      name: name.trim(),
      description: description.trim() || 'Prepared fresh to order.',
      category: category.trim(),
      price: Math.round(Number(price) * 100) / 100,
      isVeg: Boolean(isVeg),
      isAvailable: isAvailable !== false,
      imageUrl: cleanUrl,
      artworkKey: validArtwork,
      prepMinutes: Number.isFinite(Number(prepMinutes))
        ? Math.max(5, Math.round(Number(prepMinutes)))
        : 15,
    });

    res.status(201).json({ item: created });
  });

  app.put('/api/admin/menu-items/:id', requireAdmin, (req, res) => {
    const existing = findMenuItem(req.params.id);
    if (!existing) {
      res.status(404).json({ error: 'Menu item not found.' });
      return;
    }

    const {
      restaurantId,
      name,
      description,
      category,
      price,
      isVeg,
      isAvailable,
      imageUrl,
      artworkKey,
      prepMinutes,
    } = req.body ?? {};

    const cleanUrl =
      typeof imageUrl === 'string' ? imageUrl.trim() : existing.imageUrl;
    if (!isSafeImageUrl(cleanUrl)) {
      res.status(400).json({ error: 'Invalid image URL.' });
      return;
    }

    const updated = updateMenuItem(req.params.id, {
      restaurantId:
        typeof restaurantId === 'string' && findRestaurant(restaurantId)
          ? restaurantId
          : existing.restaurantId,
      name:
        typeof name === 'string' && name.trim().length >= 2
          ? name.trim()
          : existing.name,
      description:
        typeof description === 'string'
          ? description.trim()
          : existing.description,
      category:
        typeof category === 'string' && category.trim()
          ? category.trim()
          : existing.category,
      price:
        price !== undefined && Number.isFinite(Number(price)) && Number(price) > 0
          ? Math.round(Number(price) * 100) / 100
          : existing.price,
      isVeg: typeof isVeg === 'boolean' ? isVeg : existing.isVeg,
      isAvailable:
        typeof isAvailable === 'boolean' ? isAvailable : existing.isAvailable,
      imageUrl: cleanUrl,
      artworkKey: VALID_ARTWORK_KEYS.includes(artworkKey)
        ? artworkKey
        : existing.artworkKey,
      prepMinutes:
        prepMinutes !== undefined && Number.isFinite(Number(prepMinutes))
          ? Math.max(5, Math.round(Number(prepMinutes)))
          : existing.prepMinutes,
    });

    res.json({ item: updated });
  });

  app.delete('/api/admin/menu-items/:id', requireAdmin, (req, res) => {
    const ok = deleteMenuItem(req.params.id);
    if (!ok) {
      res.status(404).json({ error: 'Menu item not found.' });
      return;
    }
    res.json({ deleted: true });
  });

  // Vite or static serving
  const distDir = path.resolve(process.cwd(), 'dist');
  if (IS_PROD && fs.existsSync(path.join(distDir, 'index.html'))) {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Food Delivery server running on http://localhost:${PORT}`);
  });
}

startServer();

