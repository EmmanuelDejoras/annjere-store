import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { toast } from 'sonner'
import { supabase } from '@/lib/supabase'
import type { Product } from '@/types/product'

interface DbProduct {
  id: string
  name: string
  price: number
  image_url: string
  description: string
  category: string
  stock: number
  created_at: string
}

function toProduct(row: DbProduct): Product {
  return {
    id: row.id,
    name: row.name,
    price: Number(row.price),
    imageUrl: row.image_url,
    description: row.description,
    category: row.category,
    stock: row.stock,
    createdAt: new Date(row.created_at).getTime(),
  }
}

interface ProductStore {
  products: Product[]
  fetchProducts: () => Promise<void>
  addProduct: (data: Omit<Product, 'id' | 'createdAt'>) => void
  updateProduct: (id: string, data: Omit<Product, 'id' | 'createdAt'>) => void
  deleteProduct: (id: string) => void
}

export const useProductStore = create<ProductStore>()(
  persist(
    (set, get) => ({
      products: [],

      fetchProducts: async () => {
        try {
          const { data, error } = await supabase
            .from('products')
            .select('*')
            .order('created_at', { ascending: false })
          if (error) {
            toast.error('Failed to load products from server.')
            return
          }
          set({ products: (data as DbProduct[]).map(toProduct) })
        } catch {
          toast.error('Failed to load products.')
        }
      },

      addProduct: (data) => {
        const id = crypto.randomUUID()
        const createdAt = Date.now()
        const newProduct: Product = { ...data, id, createdAt }
        set((s) => ({ products: [newProduct, ...s.products] }))

        void supabase
          .from('products')
          .insert({
            id,
            name: data.name,
            price: data.price,
            image_url: data.imageUrl,
            description: data.description,
            category: data.category,
            stock: data.stock,
          })
          .then(({ error: err }) => {
            if (err) {
              toast.error('Product saved locally only (server sync failed).')
            }
          })
      },

      updateProduct: (id, data) => {
    const prev = get().products.find((p) => p.id === id)
    set((s) => ({
      products: s.products.map((p) => (p.id === id ? { ...p, ...data } : p)),
    }))

    void supabase
      .from('products')
      .update({
        name: data.name,
        price: data.price,
        image_url: data.imageUrl,
        description: data.description,
        category: data.category,
        stock: data.stock,
      })
      .eq('id', id)
      .then(({ error: err }) => {
        if (err) {
          if (prev) {
            set((s) => ({
              products: s.products.map((p) => (p.id === id ? prev : p)),
            }))
          }
          toast.error('Failed to update product.')
        }
      })
  },

      deleteProduct: (id) => {
    const prev = get().products.find((p) => p.id === id)
    set((s) => ({ products: s.products.filter((p) => p.id !== id) }))

    void supabase
      .from('products')
      .delete()
      .eq('id', id)
      .then(({ error: err }) => {
        if (err) {
          if (prev) {
            set((s) => ({ products: [prev, ...s.products] }))
          }
          toast.error('Failed to delete product.')
        }
      })
  },
    }),
    {
      name: 'annjere-products',
      partialize: (s) => ({ products: s.products }),
    },
  ),
)
