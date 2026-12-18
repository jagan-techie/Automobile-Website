import { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { SiteConfigProvider } from './context/SiteConfigContext';
import { ToastProvider } from './context/ToastContext';
import { VehicleProvider } from './context/VehicleContext';
import { CompareProvider } from './context/CompareContext';
import { ErrorBoundary } from './components/layout/ErrorBoundary';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { StickyWhatsApp } from './components/layout/StickyWhatsApp';
import { CompareBar } from './components/product/CompareBar';

import { HomePage } from './pages/HomePage';
import { CatalogPage } from './pages/CatalogPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { CartPage } from './pages/CartPage';
import { OrderTrackingPage } from './pages/OrderTrackingPage';
import { ContactPage } from './pages/ContactPage';
import { AuthPage } from './pages/AuthPage';
import { WholesalePortalPage } from './pages/WholesalePortalPage';
import { ComponentExplorerPage } from './pages/ComponentExplorerPage';
import { NotFoundPage } from './pages/NotFoundPage';

const AdminDashboardPage = lazy(() =>
  import('./pages/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage }))
);

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

function PageShell({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation();
  return (
    <motion.main
      key={pathname}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.22, ease: 'easeOut' }}
      className="flex-1"
    >
      {children}
    </motion.main>
  );
}

export function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <ToastProvider>
          <AuthProvider>
            <SiteConfigProvider>
              <VehicleProvider>
                <CompareProvider>
                  <CartProvider>
                    <ScrollToTop />
                    <div className="flex min-h-screen flex-col bg-[#0D0E11] text-[#F2F3F5]">
                      <Navbar />
                      <PageShell>
                        <Suspense
                          fallback={
                            <div className="flex min-h-[60vh] items-center justify-center pt-20 text-sm text-[#9DA3AE]">
                              Loading module...
                            </div>
                          }
                        >
                          <Routes>
                            <Route path="/" element={<HomePage />} />
                            <Route path="/explorer" element={<ComponentExplorerPage />} />
                            <Route path="/catalog" element={<CatalogPage />} />
                            <Route path="/products/:slug" element={<ProductDetailPage />} />
                            <Route path="/cart" element={<CartPage />} />
                            <Route path="/wholesale" element={<WholesalePortalPage />} />
                            <Route path="/track" element={<OrderTrackingPage />} />
                            <Route path="/contact" element={<ContactPage />} />
                            <Route path="/auth" element={<AuthPage />} />
                            <Route path="/admin" element={<AdminDashboardPage />} />
                            <Route path="*" element={<NotFoundPage />} />
                          </Routes>
                        </Suspense>
                      </PageShell>
                      <Footer />
                      <CompareBar />
                      <StickyWhatsApp />
                    </div>
                  </CartProvider>
                </CompareProvider>
              </VehicleProvider>
            </SiteConfigProvider>
          </AuthProvider>
        </ToastProvider>
      </BrowserRouter>
    </ErrorBoundary>
  );
}

export default App;
