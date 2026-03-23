import { useEffect, useRef } from 'react'
import { useAuthStore } from '@/store/authStore'
import { useProductStore } from '@/store/productStore'
import { useOrderStore } from '@/store/orderStore'
import { useReviewStore } from '@/store/reviewStore'
import { useSupplierStore } from '@/store/supplierStore'

export function useDataInit() {
  const initAuth = useAuthStore((s) => s.initAuth)
  const fetchProducts = useProductStore((s) => s.fetchProducts)
  const fetchOrders = useOrderStore((s) => s.fetchOrders)
  const fetchReviews = useReviewStore((s) => s.fetchReviews)
  const fetchSuppliers = useSupplierStore((s) => s.fetchSuppliers)
  const initialized = useRef(false)

  useEffect(() => {
    if (initialized.current) return
    initialized.current = true

    // Await auth session restore first so Supabase RLS-protected
    // queries (products, orders, etc.) run with a valid token.
    void (async () => {
      await initAuth()
      await Promise.all([
        fetchProducts(),
        fetchOrders(),
        fetchReviews(),
        fetchSuppliers(),
      ])
    })()
  }, [initAuth, fetchProducts, fetchOrders, fetchReviews, fetchSuppliers])
}
