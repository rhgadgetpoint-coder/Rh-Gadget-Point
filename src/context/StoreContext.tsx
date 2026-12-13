import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type { User } from 'firebase/auth';
import {
  INITIAL_BANNERS,
  INITIAL_CATEGORIES,
  INITIAL_PRODUCTS,
  INITIAL_STORE_SETTINGS,
  calculateDiscountPercent,
} from '@/src/data/seedData';
import { isFirebaseConfigured } from '@/src/config/firebase';
import {
  testConnection,
  fetchStoreDataFromFirestore,
  saveProductToFirestore,
  deleteProductFromFirestore,
  saveCategoryToFirestore,
  deleteCategoryFromFirestore,
  saveBannerToFirestore,
  deleteBannerFromFirestore,
  saveStoreSettingsToFirestore,
  seedCatalogToFirestoreOnce,
  uploadCroppedImageToStorage,
  loginCustomerWithGoogle,
  logoutFirebaseUser,
  loginAdminWithGoogle,
  loginAdminWithFirebase,
  logoutAdminFromFirebase,
  changeAdminPasswordFirebase,
  subscribeToAuth,
  createOrderInFirestore,
  subscribeToCustomerOrders,
  subscribeToAdminOrders,
  updateOrderStatusInFirestore,
  deleteOrderFromFirestore,
} from '@/src/services/firebaseService';
import type {
  AdminTab,
  AppView,
  Banner,
  CartItem,
  Category,
  Order,
  OrderItem,
  OrderStatus,
  Product,
  StoreSettings,
} from '@/src/types/store';

export type CheckoutContextPayload =
  | { mode: 'single'; product: Product; quantity: number }
  | { mode: 'cart'; items: CartItem[] }
  | null;

interface StoreContextValue {
  isFirebaseMode: boolean;
  authReady: boolean;
  isLoading: boolean;
  dataError: string | null;
  needsFirestoreSeed: boolean;

  products: Product[];
  categories: Category[];
  banners: Banner[];
  settings: StoreSettings;

  activeView: AppView;
  setActiveView: (view: AppView) => void;
  adminTab: AdminTab;
  setAdminTab: (tab: AdminTab) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  selectedCategoryId: string;
  setSelectedCategoryId: (id: string) => void;

  wishlistIds: string[];
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;

  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  addToCart: (product: Product, qty?: number) => void;
  updateCartQuantity: (productId: string, qty: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;

  detailProduct: Product | null;
  setDetailProduct: (product: Product | null) => void;
  checkoutPayload: CheckoutContextPayload;
  openBuyNow: (product: Product, quantity?: number) => void;
  openCartCheckout: () => void;
  closeCheckout: () => void;

  // Customer Account & Order Tracking
  currentUser: User | null;
  isCustomerAccountOpen: boolean;
  setIsCustomerAccountOpen: (open: boolean) => void;
  customerOrders: Order[];
  loginCustomer: () => Promise<User>;
  logoutCustomer: () => Promise<void>;
  submitOrder: (input: {
    customerName: string;
    mobileNumber: string;
    district: string;
    area: string;
    fullAddress: string;
    customerEmail: string;
    items: OrderItem[];
    totalQuantity: number;
    subtotal: number;
    deliveryCharge: number;
    totalAmount: number;
  }) => Promise<Order>;

  // Admin Auth & Orders
  firebaseUser: User | null;
  isAdminAuthorized: boolean;
  adminOrders: Order[];
  loginGoogleAdmin: () => Promise<void>;
  loginFirebaseAdmin: (email: string, password: string) => Promise<void>;
  logoutAdmin: () => Promise<void>;
  changeAdminPassword: (currentPassword: string, newPassword: string) => Promise<void>;
  updateOrderStatus: (orderId: string, status: OrderStatus, adminNote?: string) => Promise<void>;
  deleteOrder: (orderId: string) => Promise<void>;

  seedInitialCatalogToFirestore: () => Promise<void>;
  saveProduct: (product: Product) => Promise<void>;
  deleteProduct: (productId: string) => Promise<void>;
  saveCategory: (category: Category) => Promise<void>;
  deleteCategory: (categoryId: string) => Promise<void>;
  saveBanner: (banner: Banner) => Promise<void>;
  deleteBanner: (bannerId: string) => Promise<void>;
  saveSettings: (nextSettings: StoreSettings) => Promise<void>;
  uploadImageAsset: (
    folder: 'products' | 'categories' | 'banners',
    itemId: string,
    dataUrl: string
  ) => Promise<string>;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [categories, setCategories] = useState<Category[]>(INITIAL_CATEGORIES);
  const [banners, setBanners] = useState<Banner[]>(INITIAL_BANNERS);
  const [settings, setSettings] = useState<StoreSettings>(INITIAL_STORE_SETTINGS);

  const [authReady, setAuthReady] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(isFirebaseConfigured);
  const [dataError, setDataError] = useState<string | null>(null);
  const [needsFirestoreSeed, setNeedsFirestoreSeed] = useState<boolean>(false);

  const [activeView, setActiveView] = useState<AppView>('storefront');
  const [adminTab, setAdminTab] = useState<AdminTab>('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState('all');

  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [detailProduct, setDetailProduct] = useState<Product | null>(null);
  const [checkoutPayload, setCheckoutPayload] = useState<CheckoutContextPayload>(null);

  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isAdminAuthorized, setIsAdminAuthorized] = useState<boolean>(false);
  const [isCustomerAccountOpen, setIsCustomerAccountOpen] = useState<boolean>(false);
  const [customerOrders, setCustomerOrders] = useState<Order[]>([]);
  const [adminOrders, setAdminOrders] = useState<Order[]>([]);

  // Auth listener & startup connection check
  useEffect(() => {
    if (isFirebaseConfigured) {
      void testConnection();
    }
    const unsubscribe = subscribeToAuth((user, isAdmin, ready) => {
      setCurrentUser(user);
      setIsAdminAuthorized(isAdmin);
      setAuthReady(ready);
      if (!isAdmin) {
        setActiveView((prev) => (prev === 'admin-dashboard' ? 'admin-login' : prev));
      }
    });
    return unsubscribe;
  }, []);

  // Fetch public catalog from Cloud Firestore
  useEffect(() => {
    if (!isFirebaseConfigured) {
      setIsLoading(false);
      return;
    }

    let cancelled = false;
    setIsLoading(true);
    setDataError(null);

    fetchStoreDataFromFirestore()
      .then((remote) => {
        if (cancelled) return;
        const hasRemoteCatalog =
          remote.products.length > 0 || remote.categories.length > 0;
        setNeedsFirestoreSeed(!hasRemoteCatalog);
        if (remote.products.length > 0) setProducts(remote.products);
        if (remote.categories.length > 0) setCategories(remote.categories);
        if (remote.banners.length > 0) setBanners(remote.banners);
        if (remote.settings) setSettings(remote.settings);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        const message =
          err instanceof Error ? err.message : 'Could not load catalog from Firestore.';
        setDataError(message);
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Live subscription for signed-in customer's own orders
  const customerUid = currentUser?.uid || null;
  useEffect(() => {
    if (!authReady || !customerUid) {
      setCustomerOrders([]);
      return;
    }
    const unsubscribe = subscribeToCustomerOrders(
      customerUid,
      (orders) => setCustomerOrders(orders),
      (err) => console.error('Customer orders listener error:', err)
    );
    return unsubscribe;
  }, [authReady, customerUid]);

  // Live subscription for all orders when verified Admin is viewing Admin Dashboard
  useEffect(() => {
    if (!authReady || !isAdminAuthorized || activeView !== 'admin-dashboard') {
      return;
    }
    const unsubscribe = subscribeToAdminOrders(
      (orders) => setAdminOrders(orders),
      (err) => console.error('Admin orders listener error:', err)
    );
    return unsubscribe;
  }, [authReady, isAdminAuthorized, activeView]);

  const safeSetActiveView = useCallback(
    (next: AppView) => {
      if (next === 'admin-dashboard' && !isAdminAuthorized) {
        setActiveView('admin-login');
        return;
      }
      setActiveView(next);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [isAdminAuthorized]
  );

  const toggleWishlist = useCallback((productId: string) => {
    setWishlistIds((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  }, []);

  const isWishlisted = useCallback(
    (productId: string) => wishlistIds.includes(productId),
    [wishlistIds]
  );

  const addToCart = useCallback((product: Product, qty = 1) => {
    if (product.stockStatus === 'out_of_stock' || product.stockCount <= 0) return;
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? {
                ...item,
                quantity: Math.min(item.quantity + qty, Math.max(1, product.stockCount)),
              }
            : item
        );
      }
      return [...prev, { product, quantity: Math.min(qty, Math.max(1, product.stockCount)) }];
    });
    setIsCartOpen(true);
  }, []);

  const updateCartQuantity = useCallback((productId: string, qty: number) => {
    setCart((prev) => {
      if (qty <= 0) return prev.filter((item) => item.product.id !== productId);
      return prev.map((item) =>
        item.product.id === productId
          ? {
              ...item,
              quantity: Math.min(qty, Math.max(1, item.product.stockCount || 99)),
            }
          : item
      );
    });
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  const openBuyNow = useCallback((product: Product, quantity = 1) => {
    setDetailProduct(null);
    setIsCartOpen(false);
    setCheckoutPayload({ mode: 'single', product, quantity });
  }, []);

  const openCartCheckout = useCallback(() => {
    if (cart.length === 0) return;
    setIsCartOpen(false);
    setCheckoutPayload({ mode: 'cart', items: cart });
  }, [cart]);

  const closeCheckout = useCallback(() => setCheckoutPayload(null), []);

  const loginCustomer = useCallback(async () => {
    const user = await loginCustomerWithGoogle();
    setCurrentUser(user);
    return user;
  }, []);

  const logoutCustomer = useCallback(async () => {
    await logoutFirebaseUser();
    setCurrentUser(null);
    setIsAdminAuthorized(false);
    setCustomerOrders([]);
    setAdminOrders([]);
  }, []);

  const submitOrder = useCallback(
    async (input: {
      customerName: string;
      mobileNumber: string;
      district: string;
      area: string;
      fullAddress: string;
      customerEmail: string;
      items: OrderItem[];
      totalQuantity: number;
      subtotal: number;
      deliveryCharge: number;
      totalAmount: number;
    }) => {
      if (!currentUser) {
        throw new Error('Please sign in first to save and track your order.');
      }
      const created = await createOrderInFirestore({
        ...input,
        userId: currentUser.uid,
      });
      return created;
    },
    [currentUser]
  );

  const loginGoogleAdmin = useCallback(async () => {
    const user = await loginAdminWithGoogle();
    setCurrentUser(user);
    setIsAdminAuthorized(true);
    setActiveView('admin-dashboard');
  }, []);

  const loginFirebaseAdmin = useCallback(async (email: string, password: string) => {
    const user = await loginAdminWithFirebase(email, password);
    setCurrentUser(user);
    setIsAdminAuthorized(true);
    setActiveView('admin-dashboard');
  }, []);

  const logoutAdmin = useCallback(async () => {
    await logoutAdminFromFirebase();
    setCurrentUser(null);
    setIsAdminAuthorized(false);
    setAdminOrders([]);
    setActiveView('storefront');
  }, []);

  const changeAdminPassword = useCallback(
    async (currentPassword: string, newPassword: string) => {
      await changeAdminPasswordFirebase(currentPassword, newPassword);
    },
    []
  );

  const updateOrderStatus = useCallback(
    async (orderId: string, status: OrderStatus, adminNote = '') => {
      if (!isAdminAuthorized) throw new Error('Unauthorized admin action.');
      await updateOrderStatusInFirestore(orderId, status, adminNote);
    },
    [isAdminAuthorized]
  );

  const deleteOrder = useCallback(
    async (orderId: string) => {
      if (!isAdminAuthorized) throw new Error('Unauthorized admin action.');
      await deleteOrderFromFirestore(orderId);
    },
    [isAdminAuthorized]
  );

  const seedInitialCatalogToFirestore = useCallback(async () => {
    if (!isAdminAuthorized) throw new Error('Unauthorized admin action.');
    await seedCatalogToFirestoreOnce({
      categories,
      banners,
      products,
      settings,
    });
    setNeedsFirestoreSeed(false);
  }, [isAdminAuthorized, categories, banners, products, settings]);

  const saveProduct = useCallback(
    async (input: Product) => {
      if (!isAdminAuthorized) throw new Error('Unauthorized admin action.');
      const computedDiscount = calculateDiscountPercent(input.price, input.oldPrice);
      const stockStatus =
        input.stockCount <= 0
          ? 'out_of_stock'
          : input.stockCount <= 5
            ? 'low_stock'
            : 'in_stock';
      const normalized: Product = {
        ...input,
        discountPercent: computedDiscount,
        stockStatus,
        updatedAt: new Date().toISOString(),
      };
      await saveProductToFirestore(normalized);
      setNeedsFirestoreSeed(false);
      setProducts((prev) => {
        const exists = prev.some((p) => p.id === normalized.id);
        return exists
          ? prev.map((p) => (p.id === normalized.id ? normalized : p))
          : [normalized, ...prev];
      });
      setCart((prev) =>
        prev.map((item) =>
          item.product.id === normalized.id ? { ...item, product: normalized } : item
        )
      );
    },
    [isAdminAuthorized]
  );

  const deleteProduct = useCallback(
    async (productId: string) => {
      if (!isAdminAuthorized) throw new Error('Unauthorized admin action.');
      await deleteProductFromFirestore(productId);
      setProducts((prev) => prev.filter((p) => p.id !== productId));
      setCart((prev) => prev.filter((item) => item.product.id !== productId));
    },
    [isAdminAuthorized]
  );

  const saveCategory = useCallback(
    async (category: Category) => {
      if (!isAdminAuthorized) throw new Error('Unauthorized admin action.');
      await saveCategoryToFirestore(category);
      setNeedsFirestoreSeed(false);
      setCategories((prev) => {
        const exists = prev.some((c) => c.id === category.id);
        const next = exists
          ? prev.map((c) => (c.id === category.id ? category : c))
          : [...prev, category];
        return next.sort((a, b) => a.displayOrder - b.displayOrder);
      });
    },
    [isAdminAuthorized]
  );

  const deleteCategory = useCallback(
    async (categoryId: string) => {
      if (!isAdminAuthorized) throw new Error('Unauthorized admin action.');
      await deleteCategoryFromFirestore(categoryId);
      setCategories((prev) => prev.filter((c) => c.id !== categoryId));
    },
    [isAdminAuthorized]
  );

  const saveBanner = useCallback(
    async (banner: Banner) => {
      if (!isAdminAuthorized) throw new Error('Unauthorized admin action.');
      await saveBannerToFirestore(banner);
      setNeedsFirestoreSeed(false);
      setBanners((prev) => {
        const exists = prev.some((b) => b.id === banner.id);
        const next = exists
          ? prev.map((b) => (b.id === banner.id ? banner : b))
          : [...prev, banner];
        return next.sort((a, b) => a.displayOrder - b.displayOrder);
      });
    },
    [isAdminAuthorized]
  );

  const deleteBanner = useCallback(
    async (bannerId: string) => {
      if (!isAdminAuthorized) throw new Error('Unauthorized admin action.');
      await deleteBannerFromFirestore(bannerId);
      setBanners((prev) => prev.filter((b) => b.id !== bannerId));
    },
    [isAdminAuthorized]
  );

  const saveSettings = useCallback(
    async (nextSettings: StoreSettings) => {
      if (!isAdminAuthorized) throw new Error('Unauthorized admin action.');
      await saveStoreSettingsToFirestore(nextSettings);
      setSettings(nextSettings);
    },
    [isAdminAuthorized]
  );

  const uploadImageAsset = useCallback(
    async (
      folder: 'products' | 'categories' | 'banners',
      itemId: string,
      dataUrl: string
    ): Promise<string> => {
      if (!isAdminAuthorized) throw new Error('Unauthorized admin action.');
      return uploadCroppedImageToStorage(folder, itemId, dataUrl);
    },
    [isAdminAuthorized]
  );

  return (
    <StoreContext.Provider
      value={{
        isFirebaseMode: isFirebaseConfigured,
        authReady,
        isLoading,
        dataError,
        needsFirestoreSeed,
        products,
        categories,
        banners,
        settings,
        activeView,
        setActiveView: safeSetActiveView,
        adminTab,
        setAdminTab,
        searchQuery,
        setSearchQuery,
        selectedCategoryId,
        setSelectedCategoryId,
        wishlistIds,
        toggleWishlist,
        isWishlisted,
        cart,
        cartCount,
        cartSubtotal,
        isCartOpen,
        setIsCartOpen,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        detailProduct,
        setDetailProduct,
        checkoutPayload,
        openBuyNow,
        openCartCheckout,
        closeCheckout,
        currentUser,
        isCustomerAccountOpen,
        setIsCustomerAccountOpen,
        customerOrders,
        loginCustomer,
        logoutCustomer,
        submitOrder,
        firebaseUser: isAdminAuthorized ? currentUser : null,
        isAdminAuthorized,
        adminOrders,
        loginGoogleAdmin,
        loginFirebaseAdmin,
        logoutAdmin,
        changeAdminPassword,
        updateOrderStatus,
        deleteOrder,
        seedInitialCatalogToFirestore,
        saveProduct,
        deleteProduct,
        saveCategory,
        deleteCategory,
        saveBanner,
        deleteBanner,
        saveSettings,
        uploadImageAsset,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
