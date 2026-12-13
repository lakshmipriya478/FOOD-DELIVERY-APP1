import { useCallback, useEffect, useMemo, useState } from 'react';
import { AppLauncher } from './components/AppLauncher';
import { CartDrawer } from './components/CartDrawer';
import { Footer } from './components/Footer';
import { Navbar, type AppView } from './components/Navbar';
import { api } from './lib/api';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AuthPage } from './pages/AuthPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { DishDetailPage } from './pages/DishDetailPage';
import { HomePage } from './pages/HomePage';
import { MenuSearchPage } from './pages/MenuSearchPage';
import { OrderTrackingPage } from './pages/OrderTrackingPage';
import { RestaurantDetailPage } from './pages/RestaurantDetailPage';
import { RestaurantsPage } from './pages/RestaurantsPage';
import type {
  CartItem,
  MenuItem,
  Order,
  Restaurant,
  UserProfile,
} from './types';

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('home');
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [catalogError, setCatalogError] = useState('');

  const [neighborhood, setNeighborhood] = useState('Downtown Central');
  const [selectedRestaurantId, setSelectedRestaurantId] = useState<string>('');
  const [selectedDishId, setSelectedDishId] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');

  // Cart state
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);

  // Launch & auth tokens kept strictly in React memory
  const [appLaunched, setAppLaunched] = useState(false);
  const [userToken, setUserToken] = useState<string | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [showLaunchAuth, setShowLaunchAuth] = useState(true);
  const [adminToken, setAdminToken] = useState<string | null>(null);

  // Order tracking state
  const [activeTrackedOrder, setActiveTrackedOrder] = useState<Order | null>(
    null
  );
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);

  const loadCatalog = useCallback(async () => {
    try {
      const [restRes, menuRes] = await Promise.all([
        api.getRestaurants(),
        api.getMenuItems(),
      ]);
      setRestaurants(restRes.restaurants);
      setMenuItems(menuRes.items);
      setCatalogError('');
    } catch (err) {
      setCatalogError(
        err instanceof Error
          ? err.message
          : 'Unable to load restaurants and menu.'
      );
    } finally {
      setLoadingCatalog(false);
    }
  }, []);

  useEffect(() => {
    loadCatalog();
  }, [loadCatalog]);

  const navigate = (view: AppView) => {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenRestaurant = (restaurantId: string) => {
    setSelectedRestaurantId(restaurantId);
    navigate('restaurant-detail');
  };

  const handleOpenDish = (itemId: string) => {
    setSelectedDishId(itemId);
    navigate('dish-detail');
  };

  const handleSelectLocation = (location: string, openRestaurants = false) => {
    setNeighborhood(location);
    if (openRestaurants) {
      navigate('restaurants');
    }
  };

  const handleSearchFood = (query: string) => {
    setSearchQuery(query);
    navigate('menu');
  };

  const getCartQuantity = (itemId: string): number => {
    return cart.find((c) => c.menuItem.id === itemId)?.quantity ?? 0;
  };

  const handleAddToCart = (item: MenuItem, restaurantName: string) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.menuItem.id === item.id);
      if (existing) {
        return prev.map((c) =>
          c.menuItem.id === item.id ? { ...c, quantity: c.quantity + 1 } : c
        );
      }
      return [...prev, { menuItem: item, restaurantName, quantity: 1 }];
    });
  };

  const handleUpdateCartQty = (itemId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((c) =>
          c.menuItem.id === itemId
            ? { ...c, quantity: c.quantity + delta }
            : c
        )
        .filter((c) => c.quantity > 0)
    );
  };

  const handleRemoveCartItem = (itemId: string) => {
    setCart((prev) => prev.filter((c) => c.menuItem.id !== itemId));
  };

  const handleClearCart = () => {
    setCart([]);
  };

  const handleProceedToCheckout = () => {
    setCartOpen(false);
    navigate('checkout');
  };

  const handleOrderPlaced = (order: Order) => {
    setCart([]);
    setActiveTrackedOrder(order);
    setRecentOrders((prev) => [order, ...prev]);
    navigate('tracking');
  };

  const cartCount = useMemo(
    () => cart.reduce((sum, entry) => sum + entry.quantity, 0),
    [cart]
  );

  const cartSubtotal = useMemo(
    () =>
      cart.reduce(
        (sum, entry) => sum + entry.menuItem.price * entry.quantity,
        0
      ),
    [cart]
  );

  const popularItems = useMemo(() => {
    return [...menuItems].sort(
      (a, b) => Number(Boolean(b.isPopular)) - Number(Boolean(a.isPopular))
    );
  }, [menuItems]);

  const selectedRestaurant = useMemo(
    () => restaurants.find((r) => r.id === selectedRestaurantId) ?? null,
    [restaurants, selectedRestaurantId]
  );

  const selectedRestaurantItems = useMemo(
    () => menuItems.filter((i) => i.restaurantId === selectedRestaurantId),
    [menuItems, selectedRestaurantId]
  );

  const selectedDish = useMemo(
    () => menuItems.find((item) => item.id === selectedDishId) ?? null,
    [menuItems, selectedDishId]
  );

  const selectedDishRestaurant = useMemo(
    () =>
      selectedDish
        ? restaurants.find(
            (restaurant) => restaurant.id === selectedDish.restaurantId
          ) ?? null
        : null,
    [restaurants, selectedDish]
  );

  if (!appLaunched) {
    return (
      <AppLauncher
        restaurantCount={restaurants.length}
        dishCount={menuItems.length}
        onLaunch={() => setAppLaunched(true)}
      />
    );
  }

  if (showLaunchAuth && !user) {
    return (
      <AuthPage
        isLaunchGate
        user={user}
        token={userToken}
        onAuthenticated={(token, loggedInUser) => {
          setUserToken(token);
          setUser(loggedInUser);
          setShowLaunchAuth(false);
          setActiveView('home');
        }}
        onLogout={() => {
          setUserToken(null);
          setUser(null);
        }}
        onTrackOrder={(order) => {
          setActiveTrackedOrder(order);
          setShowLaunchAuth(false);
          navigate('tracking');
        }}
        onSkip={() => {
          setShowLaunchAuth(false);
          setActiveView('home');
        }}
      />
    );
  }

  return (
    <div className="page-enter flex min-h-screen flex-col bg-[#FAF9F7] text-[#171614]">
      <Navbar
        activeView={activeView}
        onNavigate={navigate}
        selectedLocation={neighborhood}
        onSelectLocation={handleSelectLocation}
        cartCount={cartCount}
        onOpenCart={() => setCartOpen(true)}
        user={user}
        hasActiveOrder={Boolean(activeTrackedOrder || recentOrders.length > 0)}
      />

      <main className="flex-1">
        {loadingCatalog ? (
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 text-center text-sm text-[#6B6661]">
            Loading neighborhood kitchens and fresh menus...
          </div>
        ) : catalogError ? (
          <div className="mx-auto max-w-md px-4 py-16 text-center">
            <p className="font-display text-lg font-semibold text-[#171614]">
              {catalogError}
            </p>
            <button
              type="button"
              onClick={loadCatalog}
              className="mt-4 rounded-lg bg-[#E84A27] px-4 py-2 text-sm font-semibold text-white hover:bg-[#CF3D1D] cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : (
          <>
            {activeView === 'home' && (
              <HomePage
                restaurants={restaurants}
                popularItems={popularItems}
                neighborhood={neighborhood}
                onChangeNeighborhood={(loc) => handleSelectLocation(loc, false)}
                onOpenLocation={(loc) => handleSelectLocation(loc, true)}
                onSearchFood={handleSearchFood}
                onSelectRestaurant={handleOpenRestaurant}
                onNavigate={navigate}
                getCartQuantity={getCartQuantity}
                onAddToCart={handleAddToCart}
                onUpdateCartQty={handleUpdateCartQty}
              />
            )}

            {activeView === 'restaurants' && (
              <RestaurantsPage
                restaurants={restaurants}
                menuItems={menuItems}
                selectedLocation={neighborhood}
                onSelectLocation={(loc) => handleSelectLocation(loc, false)}
                onSelectRestaurant={handleOpenRestaurant}
                getCartQuantity={getCartQuantity}
                onAddToCart={handleAddToCart}
                onUpdateCartQty={handleUpdateCartQty}
              />
            )}

            {activeView === 'restaurant-detail' && selectedRestaurant && (
              <RestaurantDetailPage
                restaurant={selectedRestaurant}
                items={selectedRestaurantItems}
                onBack={() => navigate('restaurants')}
                getCartQuantity={getCartQuantity}
                onAddToCart={handleAddToCart}
                onUpdateCartQty={handleUpdateCartQty}
              />
            )}

            {activeView === 'restaurant-detail' && !selectedRestaurant && (
              <RestaurantsPage
                restaurants={restaurants}
                menuItems={menuItems}
                selectedLocation={neighborhood}
                onSelectLocation={(loc) => handleSelectLocation(loc, false)}
                onSelectRestaurant={handleOpenRestaurant}
                getCartQuantity={getCartQuantity}
                onAddToCart={handleAddToCart}
                onUpdateCartQty={handleUpdateCartQty}
              />
            )}

            {activeView === 'menu' && (
              <MenuSearchPage
                restaurants={restaurants}
                menuItems={menuItems}
                searchQuery={searchQuery}
                onChangeSearch={setSearchQuery}
                getCartQuantity={getCartQuantity}
                onAddToCart={handleAddToCart}
                onUpdateCartQty={handleUpdateCartQty}
                onSelectRestaurant={handleOpenRestaurant}
                onOpenDish={handleOpenDish}
              />
            )}

            {activeView === 'dish-detail' && selectedDish && (
              <DishDetailPage
                item={selectedDish}
                restaurant={selectedDishRestaurant}
                quantity={getCartQuantity(selectedDish.id)}
                onBack={() => navigate('menu')}
                onOpenRestaurant={handleOpenRestaurant}
                onAddToCart={handleAddToCart}
                onUpdateCartQty={handleUpdateCartQty}
              />
            )}

            {activeView === 'dish-detail' && !selectedDish && (
              <MenuSearchPage
                restaurants={restaurants}
                menuItems={menuItems}
                searchQuery={searchQuery}
                onChangeSearch={setSearchQuery}
                getCartQuantity={getCartQuantity}
                onAddToCart={handleAddToCart}
                onUpdateCartQty={handleUpdateCartQty}
                onSelectRestaurant={handleOpenRestaurant}
                onOpenDish={handleOpenDish}
              />
            )}

            {activeView === 'checkout' && (
              <CheckoutPage
                items={cart}
                neighborhood={
                  neighborhood === 'All Locations'
                    ? 'Downtown Central'
                    : neighborhood
                }
                user={user}
                token={userToken}
                onBack={() => navigate('menu')}
                onUpdateQty={handleUpdateCartQty}
                onRemoveItem={handleRemoveCartItem}
                onOrderPlaced={handleOrderPlaced}
              />
            )}

            {activeView === 'tracking' && (
              <OrderTrackingPage
                initialOrder={activeTrackedOrder}
                recentOrders={recentOrders}
                onBrowseRestaurants={() => navigate('restaurants')}
                onOrderUpdated={(updated) => setActiveTrackedOrder(updated)}
              />
            )}

            {activeView === 'auth' && (
              <AuthPage
                user={user}
                token={userToken}
                onAuthenticated={(token, loggedInUser) => {
                  setUserToken(token);
                  setUser(loggedInUser);
                }}
                onLogout={() => {
                  setUserToken(null);
                  setUser(null);
                  setShowLaunchAuth(true);
                }}
                onTrackOrder={(order) => {
                  setActiveTrackedOrder(order);
                  navigate('tracking');
                }}
              />
            )}

            {activeView === 'admin' && (
              <AdminDashboardPage
                restaurants={restaurants}
                menuItems={menuItems}
                adminToken={adminToken}
                onAdminToken={(t) => setAdminToken(t)}
                onAdminLogout={() => setAdminToken(null)}
                onCatalogUpdated={loadCatalog}
              />
            )}
          </>
        )}
      </main>

      <Footer onNavigate={navigate} />

      {cartCount > 0 &&
        !cartOpen &&
        activeView !== 'checkout' &&
        activeView !== 'admin' && (
          <div className="fixed inset-x-0 bottom-4 z-30 mx-auto max-w-2xl px-4">
            <div className="flex items-center justify-between gap-4 rounded-xl bg-[#15803D] px-5 py-3 text-white shadow-xl">
              <div className="text-sm font-semibold tabular-nums">
                {cartCount} {cartCount === 1 ? 'item' : 'items'} added
                <span className="mx-2 opacity-75" aria-hidden="true">
                  |
                </span>
                ₹{cartSubtotal.toFixed(0)}
              </div>
              <button
                type="button"
                onClick={() => setCartOpen(true)}
                className="rounded-lg bg-white px-4 py-1.5 text-xs font-bold text-[#15803D] hover:bg-stone-100 transition-colors cursor-pointer whitespace-nowrap"
              >
                View Cart →
              </button>
            </div>
          </div>
        )}

      {cartCount === 0 &&
        activeTrackedOrder &&
        activeTrackedOrder.status !== 'Delivered' &&
        activeTrackedOrder.status !== 'Cancelled' &&
        activeView !== 'tracking' &&
        activeView !== 'checkout' &&
        activeView !== 'admin' && (
          <div className="fixed inset-x-0 bottom-4 z-30 mx-auto max-w-2xl px-4">
            <div className="flex items-center justify-between gap-4 rounded-xl bg-[#171614] px-5 py-3 text-white shadow-xl">
              <div className="text-sm font-semibold tabular-nums">
                Order {activeTrackedOrder.orderCode} ·{' '}
                {activeTrackedOrder.status}
                <span className="mx-2 opacity-65" aria-hidden="true">
                  ·
                </span>
                ETA {activeTrackedOrder.etaMinutes} mins
              </div>
              <button
                type="button"
                onClick={() => navigate('tracking')}
                className="rounded-lg bg-[#E84A27] px-4 py-1.5 text-xs font-bold text-white hover:bg-[#CF3D1D] transition-colors cursor-pointer whitespace-nowrap"
              >
                Track Live →
              </button>
            </div>
          </div>
        )}

      <CartDrawer
        isOpen={cartOpen}
        items={cart}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateCartQty}
        onRemoveItem={handleRemoveCartItem}
        onClearCart={handleClearCart}
        onCheckout={handleProceedToCheckout}
      />
    </div>
  );
}
