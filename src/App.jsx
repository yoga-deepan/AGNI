import { useEffect, Suspense, lazy } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { HelmetProvider } from 'react-helmet-async'
import { useAuthStore } from '@/store/authStore'

// Layout
import Header from '@/components/common/Header'
import Footer from '@/components/common/Footer'
import CartDrawer from '@/components/cart/CartDrawer'
import WhatsAppButton from '@/components/common/WhatsAppButton'
import PageLoader from '@/components/common/PageLoader'

// Lazy-loaded pages
const HomePage       = lazy(() => import('@/pages/HomePage'))
const ShopPage       = lazy(() => import('@/pages/ShopPage'))
const ProductPage    = lazy(() => import('@/pages/ProductPage'))
const CartPage       = lazy(() => import('@/pages/CartPage'))
const CheckoutPage   = lazy(() => import('@/pages/CheckoutPage'))
const OrderSuccess   = lazy(() => import('@/pages/OrderSuccess'))
const LoginPage      = lazy(() => import('@/pages/LoginPage'))
const DashboardPage  = lazy(() => import('@/pages/DashboardPage'))
const WishlistPage   = lazy(() => import('@/pages/WishlistPage'))
const BulkOrderPage  = lazy(() => import('@/pages/BulkOrderPage'))
const SearchPage     = lazy(() => import('@/pages/SearchPage'))
const AboutPage      = lazy(() => import('@/pages/AboutPage'))
const ContactPage    = lazy(() => import('@/pages/ContactPage'))

// Admin
const AdminLayout    = lazy(() => import('@/pages/admin/AdminLayout'))
const AdminDashboard = lazy(() => import('@/pages/admin/AdminDashboard'))
const AdminProducts  = lazy(() => import('@/pages/admin/AdminProducts'))
const AdminOrders    = lazy(() => import('@/pages/admin/AdminOrders'))
const AdminCoupons   = lazy(() => import('@/pages/admin/AdminCoupons'))
const AdminCategories = lazy(() => import('@/pages/admin/AdminCategories'))
const AdminBulkEnquiries = lazy(() => import('@/pages/admin/AdminBulkEnquiries'))

// Protected route
const ProtectedRoute = ({ children }) => {
  const { isLoggedIn, loading } = useAuthStore()
  if (loading) return <PageLoader />
  if (!isLoggedIn()) return <Navigate to="/login" replace />
  return children
}

const AdminRoute = ({ children }) => {
  const { isAdmin, loading } = useAuthStore()
  if (loading) return <PageLoader />
  if (!isAdmin()) return <Navigate to="/" replace />
  return children
}

// Public layout wrapper
const PublicLayout = ({ children }) => (
  <div className="min-h-screen flex flex-col">
    <Header />
    <main className="flex-1 pt-16">{children}</main>
    <Footer />
    <CartDrawer />
    <WhatsAppButton />
  </div>
)

export default function App() {
  const { init } = useAuthStore()

  useEffect(() => { init() }, [])

  return (
    <HelmetProvider>
      <BrowserRouter>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<PublicLayout><HomePage /></PublicLayout>} />
            <Route path="/shop" element={<PublicLayout><ShopPage /></PublicLayout>} />
            <Route path="/shop/:category" element={<PublicLayout><ShopPage /></PublicLayout>} />
            <Route path="/product/:slug" element={<PublicLayout><ProductPage /></PublicLayout>} />
            <Route path="/cart" element={<PublicLayout><CartPage /></PublicLayout>} />
            <Route path="/search" element={<PublicLayout><SearchPage /></PublicLayout>} />
            <Route path="/bulk-order" element={<PublicLayout><BulkOrderPage /></PublicLayout>} />
            <Route path="/about" element={<PublicLayout><AboutPage /></PublicLayout>} />
            <Route path="/contact" element={<PublicLayout><ContactPage /></PublicLayout>} />
            <Route path="/login" element={<LoginPage />} />

            {/* Protected Routes */}
            <Route path="/checkout" element={
              <ProtectedRoute>
                <PublicLayout><CheckoutPage /></PublicLayout>
              </ProtectedRoute>
            } />
            <Route path="/order-success/:orderId" element={
              <ProtectedRoute>
                <PublicLayout><OrderSuccess /></PublicLayout>
              </ProtectedRoute>
            } />
            <Route path="/dashboard/*" element={
              <ProtectedRoute>
                <PublicLayout><DashboardPage /></PublicLayout>
              </ProtectedRoute>
            } />
            <Route path="/wishlist" element={
              <ProtectedRoute>
                <PublicLayout><WishlistPage /></PublicLayout>
              </ProtectedRoute>
            } />

            {/* Admin Routes */}
            <Route path="/admin" element={
              <AdminRoute><AdminLayout /></AdminRoute>
            }>
              <Route index element={<AdminDashboard />} />
              <Route path="products" element={<AdminProducts />} />
              <Route path="orders" element={<AdminOrders />} />
              <Route path="categories" element={<AdminCategories />} />
              <Route path="coupons" element={<AdminCoupons />} />
              <Route path="bulk-enquiries" element={<AdminBulkEnquiries />} />
            </Route>

            {/* Catch all */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>

        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: {
              background: '#1a1a1a',
              color: '#fff',
              border: '1px solid rgba(255,193,7,0.3)',
              borderRadius: '12px',
            },
            success: { iconTheme: { primary: '#ffc107', secondary: '#0d0d0d' } },
            error:   { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
          }}
        />
      </BrowserRouter>
    </HelmetProvider>
  )
}
