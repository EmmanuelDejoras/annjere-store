import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AppLayout } from '@/components/layout/AppLayout'
import { useAuthStore } from '@/store/authStore'
import { ProtectedRoute } from '@/components/auth/ProtectedRoute'
import { AdminRoute } from '@/components/auth/AdminRoute'
import { useDataInit } from '@/hooks/useDataInit'

import { LoginPage } from '@/pages/LoginPage'
import { RegisterPage } from '@/pages/RegisterPage'
import { LandingPage } from '@/pages/LandingPage'
import { ShopPage } from '@/pages/ShopPage'
import { ProductDetailPage } from '@/pages/ProductDetailPage'
import { CartPage } from '@/pages/CartPage'
import { CheckoutPage } from '@/pages/CheckoutPage'
import { OrdersPage } from '@/pages/OrdersPage'
import { AboutPage } from '@/pages/AboutPage'
import { ContactPage } from '@/pages/ContactPage'
import { InventoryPage } from '@/pages/admin/InventoryPage'
import { SuppliersPage } from '@/pages/admin/SuppliersPage'
import { AdminOrdersPage } from '@/pages/admin/AdminOrdersPage'

function HomeRedirect() {
  const isAdmin = useAuthStore((s) => s.currentUser?.role === 'admin')
  return isAdmin ? <Navigate to="/shop" replace /> : <LandingPage />
}

function AppContent() {
  useDataInit()
  const loading = useAuthStore((s) => s.loading)

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <span className="size-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    )
  }

  return (
    <Routes>
      {/* Standalone auth pages */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Main app — all share Navbar + Footer via AppLayout */}
      <Route element={<AppLayout />}>
        <Route path="/" element={<HomeRedirect />} />
        <Route
          path="/shop"
          element={<ProtectedRoute><ShopPage /></ProtectedRoute>}
        />
        <Route
          path="/product/:id"
          element={<ProtectedRoute><ProductDetailPage /></ProtectedRoute>}
        />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact" element={<ContactPage />} />

        {/* Login required */}
        <Route
          path="/checkout"
          element={<ProtectedRoute><CheckoutPage /></ProtectedRoute>}
        />
        <Route
          path="/orders"
          element={<ProtectedRoute><OrdersPage /></ProtectedRoute>}
        />

        {/* Admin only */}
        <Route
          path="/admin/inventory"
          element={<AdminRoute><InventoryPage /></AdminRoute>}
        />
        <Route
          path="/admin/suppliers"
          element={<AdminRoute><SuppliersPage /></AdminRoute>}
        />
        <Route
          path="/admin/orders"
          element={<AdminRoute><AdminOrdersPage /></AdminRoute>}
        />
      </Route>
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  )
}
