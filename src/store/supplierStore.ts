import { create } from 'zustand'
import { toast } from 'sonner'
import { supabase } from '@/lib/supabase'
import type { Supplier } from '@/types/supplier'

interface DbSupplier {
  id: string
  name: string
  contact_person: string
  email: string
  phone: string
  address: string
  categories: string[]
  created_at: string
}

function toSupplier(row: DbSupplier): Supplier {
  return {
    id: row.id,
    name: row.name,
    contactPerson: row.contact_person,
    email: row.email,
    phone: row.phone,
    address: row.address,
    categories: row.categories,
    createdAt: new Date(row.created_at).getTime(),
  }
}

interface SupplierStore {
  suppliers: Supplier[]
  fetchSuppliers: () => Promise<void>
  addSupplier: (data: Omit<Supplier, 'id' | 'createdAt'>) => void
  updateSupplier: (id: string, data: Omit<Supplier, 'id' | 'createdAt'>) => void
  deleteSupplier: (id: string) => void
}

export const useSupplierStore = create<SupplierStore>()((set, get) => ({
  suppliers: [],

  fetchSuppliers: async () => {
    const { data, error } = await supabase
      .from('suppliers')
      .select('*')
      .order('created_at', { ascending: false })
    if (error) return
    set({ suppliers: (data as DbSupplier[]).map(toSupplier) })
  },

  addSupplier: (data) => {
    const id = crypto.randomUUID()
    const createdAt = Date.now()
    const newSupplier: Supplier = { ...data, id, createdAt }
    set((s) => ({ suppliers: [newSupplier, ...s.suppliers] }))

    void supabase
      .from('suppliers')
      .insert({
        id,
        name: data.name,
        contact_person: data.contactPerson,
        email: data.email,
        phone: data.phone,
        address: data.address,
        categories: data.categories,
      })
      .then(({ error: err }) => {
        if (err) {
          set((s) => ({ suppliers: s.suppliers.filter((sup) => sup.id !== id) }))
          toast.error('Failed to save supplier.')
        }
      })
  },

  updateSupplier: (id, data) => {
    const prev = get().suppliers.find((s) => s.id === id)
    set((s) => ({
      suppliers: s.suppliers.map((sup) => (sup.id === id ? { ...sup, ...data } : sup)),
    }))

    void supabase
      .from('suppliers')
      .update({
        name: data.name,
        contact_person: data.contactPerson,
        email: data.email,
        phone: data.phone,
        address: data.address,
        categories: data.categories,
      })
      .eq('id', id)
      .then(({ error: err }) => {
        if (err) {
          if (prev) {
            set((s) => ({
              suppliers: s.suppliers.map((sup) => (sup.id === id ? prev : sup)),
            }))
          }
          toast.error('Failed to update supplier.')
        }
      })
  },

  deleteSupplier: (id) => {
    const prev = get().suppliers.find((s) => s.id === id)
    set((s) => ({ suppliers: s.suppliers.filter((sup) => sup.id !== id) }))

    void supabase
      .from('suppliers')
      .delete()
      .eq('id', id)
      .then(({ error: err }) => {
        if (err) {
          if (prev) {
            set((s) => ({ suppliers: [prev, ...s.suppliers] }))
          }
          toast.error('Failed to delete supplier.')
        }
      })
  },
}))
