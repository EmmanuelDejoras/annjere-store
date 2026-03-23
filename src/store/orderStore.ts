import { create } from 'zustand'
import { toast } from 'sonner'
import { supabase } from '@/lib/supabase'
import type { Order, OrderStatus, OrderItem, ShippingAddress } from '@/types/order'

interface DbOrder {
  id: string
  user_id: string
  user_name: string
  user_email: string
  items: OrderItem[]
  status: OrderStatus
  total: number
  shipping_address: ShippingAddress
  created_at: string
  updated_at: string
}

function toOrder(row: DbOrder): Order {
  return {
    id: row.id,
    userId: row.user_id,
    userName: row.user_name,
    userEmail: row.user_email,
    items: row.items,
    status: row.status,
    total: Number(row.total),
    shippingAddress: row.shipping_address,
    createdAt: new Date(row.created_at).getTime(),
    updatedAt: new Date(row.updated_at).getTime(),
  }
}

interface OrderStore {
  orders: Order[]
  fetchOrders: () => Promise<void>
  placeOrder: (data: Omit<Order, 'id' | 'createdAt' | 'updatedAt' | 'status'>) => string
  updateOrderStatus: (orderId: string, status: OrderStatus) => void
  getUserOrders: (userId: string) => Order[]
}

export const useOrderStore = create<OrderStore>()((set, get) => ({
  orders: [],

  fetchOrders: async () => {
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false })
    if (error) return
    set({ orders: (data as DbOrder[]).map(toOrder) })
  },

  placeOrder: (data) => {
    const id = `order-${crypto.randomUUID()}`
    const now = Date.now()
    const newOrder: Order = {
      ...data,
      id,
      status: 'pending',
      createdAt: now,
      updatedAt: now,
    }
    set((s) => ({ orders: [newOrder, ...s.orders] }))

    void supabase
      .from('orders')
      .insert({
        id,
        user_id: data.userId,
        user_name: data.userName,
        user_email: data.userEmail,
        items: data.items,
        status: 'pending',
        total: data.total,
        shipping_address: data.shippingAddress,
      })
      .then(({ error: err }) => {
        if (err) {
          set((s) => ({ orders: s.orders.filter((o) => o.id !== id) }))
          toast.error('Failed to place order. Please try again.')
        }
      })

    return id
  },

  updateOrderStatus: (orderId, status) => {
    set((s) => ({
      orders: s.orders.map((o) =>
        o.id === orderId ? { ...o, status, updatedAt: Date.now() } : o,
      ),
    }))

    void supabase
      .from('orders')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', orderId)
      .then(({ error: err }) => {
        if (err) {
          toast.error('Failed to update order status.')
        }
      })
  },

  getUserOrders: (userId) => get().orders.filter((o) => o.userId === userId),
}))
