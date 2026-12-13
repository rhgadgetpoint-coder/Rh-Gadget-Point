import {
  EmailAuthProvider,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  signOut,
  updatePassword,
  reauthenticateWithCredential,
  onAuthStateChanged,
  type User,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDocs,
  getDoc,
  getDocFromServer,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  where,
  orderBy,
  query,
  limit,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import {
  ref,
  uploadString,
  getDownloadURL,
  deleteObject,
} from 'firebase/storage';
import {
  auth,
  db,
  storage,
  AUTHORIZED_ADMIN_EMAIL,
} from '@/src/config/firebase';
import { calculateDiscountPercent } from '@/src/data/seedData';
import type {
  Banner,
  Category,
  Order,
  OrderItem,
  OrderStatus,
  Product,
  StoreSettings,
} from '@/src/types/store';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.includes('the client is offline')
    ) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

export function isAuthorizedAdminUser(user: User | null): boolean {
  if (!user || !user.email) return false;
  return (
    user.email.trim().toLowerCase() === AUTHORIZED_ADMIN_EMAIL &&
    user.emailVerified === true
  );
}

function normalizeTimestamp(val: unknown): string {
  if (val instanceof Timestamp) {
    return val.toDate().toISOString();
  }
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

function sanitizeId(raw: string, fallbackPrefix: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128);
  return cleaned || `${fallbackPrefix}-${Date.now()}`;
}

function sanitizeSlug(raw: string): string {
  const cleaned = raw
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
  return cleaned || `category-${Date.now()}`;
}

// ============================================================================
// FIREBASE AUTHENTICATION (CUSTOMER & ADMIN)
// ============================================================================

export async function loginCustomerWithGoogle(): Promise<User> {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  const credential = await signInWithPopup(auth, provider);
  if (!credential.user.emailVerified) {
    await signOut(auth);
    throw new Error('Your Google account email must be verified.');
  }
  return credential.user;
}

export async function logoutFirebaseUser(): Promise<void> {
  await signOut(auth);
}

export async function loginAdminWithGoogle(): Promise<User> {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({
    login_hint: AUTHORIZED_ADMIN_EMAIL,
    prompt: 'select_account',
  });
  const credential = await signInWithPopup(auth, provider);
  if (!isAuthorizedAdminUser(credential.user)) {
    const signedEmail = credential.user.email || 'unknown';
    await signOut(auth);
    throw new Error(
      `Access denied for ${signedEmail}. Sign in with the authorized store administrator account (${AUTHORIZED_ADMIN_EMAIL}).`
    );
  }
  return credential.user;
}

export async function loginAdminWithFirebase(
  email: string,
  password: string
): Promise<User> {
  const normalizedEmail = email.trim().toLowerCase();
  if (normalizedEmail !== AUTHORIZED_ADMIN_EMAIL) {
    throw new Error(
      `Unauthorized email address. Only ${AUTHORIZED_ADMIN_EMAIL} can sign in.`
    );
  }
  const credential = await signInWithEmailAndPassword(
    auth,
    normalizedEmail,
    password
  );
  if (!isAuthorizedAdminUser(credential.user)) {
    await signOut(auth);
    throw new Error(
      'Admin account email must be verified in Firebase Authentication.'
    );
  }
  return credential.user;
}

export async function logoutAdminFromFirebase(): Promise<void> {
  await signOut(auth);
}

export async function changeAdminPasswordFirebase(
  currentPassword: string,
  newPassword: string
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !user.email) {
    throw new Error('No authenticated admin session found.');
  }
  const authCredential = EmailAuthProvider.credential(user.email, currentPassword);
  const credential = await reauthenticateWithCredential(user, authCredential);
  await updatePassword(credential.user, newPassword);
}

export function subscribeToAuth(
  callback: (user: User | null, isAdmin: boolean, authReady: boolean) => void
): () => void {
  return onAuthStateChanged(auth, (user) => {
    const isAdmin = isAuthorizedAdminUser(user);
    callback(user, isAdmin, true);
  });
}

// ============================================================================
// CLOUD FIRESTORE (BOUNDED QUERIES & STRUCTURED ERROR HANDLING)
// ============================================================================

export async function fetchStoreDataFromFirestore(): Promise<{
  products: Product[];
  categories: Category[];
  banners: Banner[];
  settings: StoreSettings | null;
}> {
  let productsSnap;
  try {
    productsSnap = await getDocs(query(collection(db, 'products'), limit(100)));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'products');
  }

  let categoriesSnap;
  try {
    categoriesSnap = await getDocs(
      query(collection(db, 'categories'), orderBy('displayOrder', 'asc'), limit(50))
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'categories');
  }

  let bannersSnap;
  try {
    bannersSnap = await getDocs(
      query(collection(db, 'banners'), orderBy('displayOrder', 'asc'), limit(20))
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'banners');
  }

  let settingsSnap;
  try {
    settingsSnap = await getDoc(doc(db, 'settings', 'store'));
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'settings/store');
  }

  return {
    products: productsSnap.docs.map((d) => {
      const data = d.data();
      return {
        ...(data as Omit<Product, 'id' | 'updatedAt'>),
        id: d.id,
        updatedAt: normalizeTimestamp(data.updatedAt),
      };
    }),
    categories: categoriesSnap.docs.map((d) => ({
      ...(d.data() as Omit<Category, 'id'>),
      id: d.id,
    })),
    banners: bannersSnap.docs.map((d) => ({
      ...(d.data() as Omit<Banner, 'id'>),
      id: d.id,
    })),
    settings: settingsSnap.exists() ? (settingsSnap.data() as StoreSettings) : null,
  };
}

// ============================================================================
// ORDERS (CUSTOMER CREATE / TRACK & ADMIN STATUS CONTROL)
// ============================================================================

export async function createOrderInFirestore(input: {
  userId: string;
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
}): Promise<Order> {
  const orderId = sanitizeId(`ord-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`, 'ord');
  const orderCode = `RH-${Date.now().toString().slice(-6)}`;
  const path = `orders/${orderId}`;

  const boundedItems: OrderItem[] = input.items.slice(0, 25).map((item) => ({
    productId: item.productId.slice(0, 128),
    name: item.name.trim().slice(0, 140),
    sku: item.sku.trim().slice(0, 40) || 'RH-ITEM',
    price: Math.max(0, Number(item.price) || 0),
    quantity: Math.max(1, Math.min(100, Math.floor(Number(item.quantity) || 1))),
    imageUrl: (item.imageUrl || '').slice(0, 250000),
  }));

  const payload = {
    orderCode,
    userId: input.userId.slice(0, 128),
    customerName: input.customerName.trim().slice(0, 120),
    mobileNumber: input.mobileNumber.trim().slice(0, 20),
    district: input.district.trim().slice(0, 60),
    area: input.area.trim().slice(0, 100),
    fullAddress: input.fullAddress.trim().slice(0, 300),
    customerEmail: input.customerEmail.trim().slice(0, 120),
    items: boundedItems,
    totalQuantity: Math.max(1, Math.min(500, Math.floor(input.totalQuantity))),
    subtotal: Math.max(0, Math.min(10000000, Number(input.subtotal) || 0)),
    deliveryCharge: Math.max(0, Math.min(50000, Number(input.deliveryCharge) || 0)),
    totalAmount: Math.max(0, Math.min(10050000, Number(input.totalAmount) || 0)),
    status: 'pending' as const,
    adminNote: '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'orders', orderId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }

  const nowIso = new Date().toISOString();
  return {
    ...payload,
    id: orderId,
    createdAt: nowIso,
    updatedAt: nowIso,
  };
}

export function subscribeToCustomerOrders(
  userId: string,
  onOrders: (orders: Order[]) => void,
  onError?: (err: Error) => void
): () => void {
  const q = query(
    collection(db, 'orders'),
    where('userId', '==', userId),
    limit(30)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs
        .map((d) => {
          const data = d.data();
          return {
            ...(data as Omit<Order, 'id' | 'createdAt' | 'updatedAt'>),
            id: d.id,
            createdAt: normalizeTimestamp(data.createdAt),
            updatedAt: normalizeTimestamp(data.updatedAt),
          };
        })
        .sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      onOrders(list);
    },
    (error) => {
      if (onError) {
        onError(error);
      } else {
        handleFirestoreError(error, OperationType.LIST, 'orders');
      }
    }
  );
}

export function subscribeToAdminOrders(
  onOrders: (orders: Order[]) => void,
  onError?: (err: Error) => void
): () => void {
  const q = query(
    collection(db, 'orders'),
    orderBy('createdAt', 'desc'),
    limit(100)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          ...(data as Omit<Order, 'id' | 'createdAt' | 'updatedAt'>),
          id: d.id,
          createdAt: normalizeTimestamp(data.createdAt),
          updatedAt: normalizeTimestamp(data.updatedAt),
        };
      });
      onOrders(list);
    },
    (error) => {
      if (onError) {
        onError(error);
      } else {
        handleFirestoreError(error, OperationType.LIST, 'orders');
      }
    }
  );
}

export async function updateOrderStatusInFirestore(
  orderId: string,
  status: OrderStatus,
  adminNote = ''
): Promise<void> {
  const safeId = sanitizeId(orderId, 'ord');
  const path = `orders/${safeId}`;
  try {
    await updateDoc(doc(db, 'orders', safeId), {
      status,
      adminNote: adminNote.trim().slice(0, 300),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteOrderFromFirestore(orderId: string): Promise<void> {
  const safeId = sanitizeId(orderId, 'ord');
  try {
    await deleteDoc(doc(db, 'orders', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `orders/${safeId}`);
  }
}

// ============================================================================
// CATALOG MUTATIONS
// ============================================================================

export async function saveProductToFirestore(product: Product): Promise<void> {
  const safeId = sanitizeId(product.id, 'prod');
  const path = `products/${safeId}`;
  const price = Math.max(0, Math.min(10000000, Number(product.price) || 0));
  const oldPrice = Math.max(0, Math.min(10000000, Number(product.oldPrice) || 0));
  const stockCount = Math.max(0, Math.min(1000000, Math.floor(Number(product.stockCount) || 0)));
  const stockStatus =
    stockCount <= 0 ? 'out_of_stock' : stockCount <= 5 ? 'low_stock' : 'in_stock';

  const payload = {
    name: product.name.trim().slice(0, 140),
    sku: product.sku.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 40) || 'RH-001',
    categoryId: sanitizeId(product.categoryId, 'cat'),
    price,
    oldPrice,
    discountPercent: Math.min(99, Math.max(0, calculateDiscountPercent(price, oldPrice))),
    stockCount,
    stockStatus,
    description: product.description.trim().slice(0, 2000),
    specs: product.specs.slice(0, 12).map((s) => s.trim().slice(0, 120)).filter(Boolean),
    imageUrl: product.imageUrl.slice(0, 250000),
    isFeatured: Boolean(product.isFeatured),
    isHotDeal: Boolean(product.isHotDeal),
    isLatest: Boolean(product.isLatest),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'products', safeId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteProductFromFirestore(productId: string): Promise<void> {
  const safeId = sanitizeId(productId, 'prod');
  try {
    await deleteDoc(doc(db, 'products', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `products/${safeId}`);
  }
}

export async function saveCategoryToFirestore(category: Category): Promise<void> {
  const safeId = sanitizeId(category.id, 'cat');
  const payload = {
    name: category.name.trim().slice(0, 80),
    slug: sanitizeSlug(category.slug || category.name),
    description: category.description.trim().slice(0, 300),
    imageUrl: category.imageUrl.slice(0, 250000),
    displayOrder: Math.max(0, Math.min(1000, Math.floor(category.displayOrder || 1))),
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'categories', safeId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `categories/${safeId}`);
  }
}

export async function deleteCategoryFromFirestore(categoryId: string): Promise<void> {
  const safeId = sanitizeId(categoryId, 'cat');
  try {
    await deleteDoc(doc(db, 'categories', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `categories/${safeId}`);
  }
}

export async function saveBannerToFirestore(banner: Banner): Promise<void> {
  const safeId = sanitizeId(banner.id, 'ban');
  const payload = {
    title: banner.title.trim().slice(0, 140),
    subtitle: banner.subtitle.trim().slice(0, 300),
    ctaText: banner.ctaText.trim().slice(0, 50),
    targetCategory: banner.targetCategory.trim().slice(0, 128),
    imageUrl: banner.imageUrl.slice(0, 250000),
    isActive: Boolean(banner.isActive),
    displayOrder: Math.max(0, Math.min(1000, Math.floor(banner.displayOrder || 1))),
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'banners', safeId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `banners/${safeId}`);
  }
}

export async function deleteBannerFromFirestore(bannerId: string): Promise<void> {
  const safeId = sanitizeId(bannerId, 'ban');
  try {
    await deleteDoc(doc(db, 'banners', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `banners/${safeId}`);
  }
}

export async function saveStoreSettingsToFirestore(
  settings: StoreSettings
): Promise<void> {
  const waDigits = settings.whatsappNumber.replace(/\D/g, '').slice(0, 15);
  const payload = {
    storeName: settings.storeName.trim().slice(0, 80) || 'RH GADGET POINT',
    tagline: settings.tagline.trim().slice(0, 120),
    whatsappNumber: waDigits.length >= 10 ? waDigits : '8801700000000',
    contactPhone: settings.contactPhone.trim().slice(0, 30),
    contactEmail: settings.contactEmail.trim().slice(0, 120),
    storeAddress: settings.storeAddress.trim().slice(0, 300),
    deliveryFeeDhaka: Math.max(0, Math.min(50000, Number(settings.deliveryFeeDhaka) || 0)),
    deliveryFeeOutside: Math.max(0, Math.min(50000, Number(settings.deliveryFeeOutside) || 0)),
    freeDeliveryThreshold: Math.max(
      0,
      Math.min(1000000, Number(settings.freeDeliveryThreshold) || 0)
    ),
    serviceHours: settings.serviceHours.trim().slice(0, 100),
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'settings', 'store'), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'settings/store');
  }
}

export async function seedCatalogToFirestoreOnce(params: {
  categories: Category[];
  banners: Banner[];
  products: Product[];
  settings: StoreSettings;
}): Promise<void> {
  for (const cat of params.categories.slice(0, 10)) {
    await saveCategoryToFirestore(cat);
  }
  for (const ban of params.banners.slice(0, 5)) {
    await saveBannerToFirestore(ban);
  }
  for (const prod of params.products.slice(0, 10)) {
    await saveProductToFirestore(prod);
  }
  await saveStoreSettingsToFirestore(params.settings);
}

// ============================================================================
// FIREBASE STORAGE
// ============================================================================

export async function uploadCroppedImageToStorage(
  folder: 'products' | 'categories' | 'banners',
  itemId: string,
  dataUrl: string
): Promise<string> {
  const safePath = `${folder}/${sanitizeId(itemId, 'img')}_${Date.now()}.jpg`;
  try {
    const storageRef = ref(storage, safePath);
    await uploadString(storageRef, dataUrl, 'data_url');
    return await getDownloadURL(storageRef);
  } catch {
    if (dataUrl.length <= 240000) {
      return dataUrl;
    }
    throw new Error(
      'Image is too large without Firebase Storage rules published. Please crop tighter or enable Storage rules.'
    );
  }
}

export async function deleteImageFromStorage(downloadUrl: string): Promise<void> {
  if (!downloadUrl.startsWith('https://firebasestorage.googleapis.com')) return;
  const storageRef = ref(storage, downloadUrl);
  await deleteObject(storageRef);
}
