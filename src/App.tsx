/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ErrorBoundary } from '@/src/components/common/ErrorBoundary';
import { StoreProvider, useStore } from '@/src/context/StoreContext';
import { StorefrontView } from '@/src/components/store/StorefrontView';
import { ProductDetailModal } from '@/src/components/store/ProductDetailModal';
import { CartDrawer } from '@/src/components/store/CartDrawer';
import { CustomerOrdersModal } from '@/src/components/store/CustomerOrdersModal';
import { CheckoutModal } from '@/src/components/checkout/CheckoutModal';
import { AdminLoginView } from '@/src/components/admin/AdminLoginView';
import { AdminDashboardView } from '@/src/components/admin/AdminDashboardView';

function AppShell() {
  const { activeView, isAdminAuthorized, authReady } = useStore();

  const renderPrimaryView = () => {
    if (activeView === 'admin-dashboard') {
      if (!authReady) {
        return (
          <div className="min-h-screen bg-black flex items-center justify-center text-sm text-slate-400">
            Verifying admin session...
          </div>
        );
      }
      return isAdminAuthorized ? <AdminDashboardView /> : <AdminLoginView />;
    }
    if (activeView === 'admin-login') {
      return isAdminAuthorized ? <AdminDashboardView /> : <AdminLoginView />;
    }
    return <StorefrontView />;
  };

  return (
    <>
      {renderPrimaryView()}
      <ProductDetailModal />
      <CartDrawer />
      <CustomerOrdersModal />
      <CheckoutModal />
    </>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <StoreProvider>
        <AppShell />
      </StoreProvider>
    </ErrorBoundary>
  );
}
