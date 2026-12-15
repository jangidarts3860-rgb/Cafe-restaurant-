import { lazy, Suspense } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { AmbiencePartyAndFooter, PartyBookingModal } from './components/AmbiencePartyAndFooter';
import {
  CheckoutPanel,
  FloatingMobileCartBar,
  MobileCartDrawer,
} from './components/CheckoutPanel';
import { DishPreviewModal } from './components/DishPreviewModal';
import { HeroAndTrust } from './components/HeroAndTrust';
import { MenuSection } from './components/MenuSection';
import { OrderConfirmedModal } from './components/OrderConfirmedModal';
import { MyOrdersDrawer } from './components/StorefrontExtras';
import { StorefrontHeader } from './components/StorefrontHeader';
import { ToastViewport } from './components/ToastViewport';
import { CafeProvider, useCafe } from './context/CafeContext';

const AdminPanel = lazy(() =>
  import('./components/AdminPanel').then((mod) => ({ default: mod.AdminPanel }))
);

function CafeShell() {
  const { route } = useCafe();

  return (
    <>
      <AnimatePresence mode="wait" initial={false}>
        {route === '/admin' ? (
          <motion.div
            key="admin-route"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          >
            <Suspense
              fallback={
                <div className="flex min-h-dvh items-center justify-center bg-[#FAF7F2] px-4 text-sm font-semibold text-[#6B574B]">
                  Loading Owner Admin…
                </div>
              }
            >
              <AdminPanel />
            </Suspense>
          </motion.div>
        ) : (
          <motion.div
            key="storefront-route"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="min-h-dvh overflow-x-clip bg-[#FAF7F2] text-[#1E1611]"
          >
            <a
              href="#menu-section"
              className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-[#1E1611] focus:px-4 focus:py-2.5 focus:text-xs focus:font-semibold focus:text-[#FAF7F2] focus:shadow-cafe-float focus:outline-none focus:ring-2 focus:ring-[#D9531E]"
            >
              Skip to menu
            </a>

            <StorefrontHeader />

            <main id="main-content">
              <HeroAndTrust />

              {/* Responsive Menu + Live Cart 65/35 Split on Desktop, Single Column on Mobile */}
              <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
                <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
                  {/* Left 65% (8 of 12 cols): Sticky Filters + Bestsellers + Pairings + All Menu */}
                  <div className="min-w-0 lg:col-span-8">
                    <MenuSection />
                  </div>

                  {/* Right 35% (4 of 12 cols): Sticky Live Cart & Quick Checkout Sidebar (Desktop) */}
                  <aside
                    id="desktop-cart-sidebar"
                    aria-label="Live Cart and Guest Checkout"
                    className="hidden lg:sticky lg:top-20 lg:col-span-4 lg:block"
                  >
                    <div className="scrollbar-none max-h-[calc(100dvh-6rem)] overflow-y-auto pb-4">
                      <CheckoutPanel />
                    </div>
                  </aside>
                </div>
              </section>

              <AmbiencePartyAndFooter />
            </main>

            <FloatingMobileCartBar />
            <MobileCartDrawer />
            <DishPreviewModal />
            <MyOrdersDrawer />
            <OrderConfirmedModal />
            <PartyBookingModal />
          </motion.div>
        )}
      </AnimatePresence>
      <ToastViewport />
    </>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <CafeProvider>
        <CafeShell />
      </CafeProvider>
    </MotionConfig>
  );
}
