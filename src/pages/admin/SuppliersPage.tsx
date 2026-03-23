import { useState } from 'react'
import { Plus, Pencil, Trash2, Truck, Mail, Phone, MapPin, X } from 'lucide-react'
import { toast } from 'sonner'
import { useSupplierStore } from '@/store/supplierStore'
import { CATEGORIES } from '@/types/product'
import type { Supplier } from '@/types/supplier'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'

const EMPTY_FORM = { name: '', contactPerson: '', email: '', phone: '', address: '', categories: [] as string[] }

export function SuppliersPage() {
  const { suppliers, addSupplier, updateSupplier, deleteSupplier } = useSupplierStore()
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Supplier | null>(null)
  const [form, setForm] = useState<typeof EMPTY_FORM>(EMPTY_FORM)
  const [deleteTarget, setDeleteTarget] = useState<Supplier | null>(null)

  const openAdd = () => { setEditing(null); setForm(EMPTY_FORM); setOpen(true) }
  const openEdit = (s: Supplier) => {
    setEditing(s)
    setForm({ name: s.name, contactPerson: s.contactPerson, email: s.email, phone: s.phone, address: s.address, categories: [...s.categories] })
    setOpen(true)
  }

  const toggleCat = (cat: string) =>
    setForm((p) => ({
      ...p,
      categories: p.categories.includes(cat) ? p.categories.filter((c) => c !== cat) : [...p.categories, cat],
    }))

  const handleSave = () => {
    if (!form.name.trim() || !form.email.trim()) { toast.error('Name and email are required.'); return }
    if (editing) {
      updateSupplier(editing.id, form)
      toast.success('Supplier updated!')
    } else {
      addSupplier(form)
      toast.success('Supplier added!')
    }
    setOpen(false)
  }

  const confirmDelete = () => {
    if (!deleteTarget) return
    deleteSupplier(deleteTarget.id)
    toast.success('Supplier removed.', { description: deleteTarget.name })
    setDeleteTarget(null)
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10">
            <Truck className="size-5 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Suppliers</h1>
            <p className="text-sm text-muted-foreground">{suppliers.length} supplier{suppliers.length !== 1 ? 's' : ''} registered</p>
          </div>
        </div>
        <Button onClick={openAdd} className="gap-1.5">
          <Plus className="size-4" />
          <span className="hidden sm:inline">Add Supplier</span>
          <span className="sm:hidden">Add</span>
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {suppliers.map((sup) => (
          <div key={sup.id} className="rounded-xl border border-border/60 p-5">
            <div className="mb-3 flex items-start justify-between gap-2">
              <div>
                <h3 className="font-semibold">{sup.name}</h3>
                <p className="text-sm text-muted-foreground">{sup.contactPerson}</p>
              </div>
              <div className="flex gap-1">
                <button onClick={() => openEdit(sup)} className="flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground transition-colors">
                  <Pencil className="size-3.5" />
                </button>
                <button onClick={() => setDeleteTarget(sup)} className="flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors">
                  <Trash2 className="size-3.5" />
                </button>
              </div>
            </div>
            <div className="space-y-1.5 text-xs text-muted-foreground">
              <div className="flex items-center gap-2"><Mail className="size-3.5 shrink-0" />{sup.email}</div>
              <div className="flex items-center gap-2"><Phone className="size-3.5 shrink-0" />{sup.phone}</div>
              <div className="flex items-start gap-2"><MapPin className="mt-0.5 size-3.5 shrink-0" />{sup.address}</div>
            </div>
            {sup.categories.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1">
                {sup.categories.map((c) => <Badge key={c} variant="secondary" className="text-xs">{c}</Badge>)}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Add/Edit dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit Supplier' : 'Add Supplier'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            {([['name', 'Supplier Name', 'text', 'e.g. TechPro Distributors'],
               ['contactPerson', 'Contact Person', 'text', 'Full name'],
               ['email', 'Email', 'email', 'supplier@example.com'],
               ['phone', 'Phone', 'tel', '+63 912-000-0000'],
               ['address', 'Address', 'text', '123 St, City'],
            ] as const).map(([field, label, type, placeholder]) => (
              <div key={field} className="space-y-1.5">
                <Label htmlFor={field}>{label}</Label>
                <Input id={field} type={type} placeholder={placeholder}
                  value={form[field as keyof typeof EMPTY_FORM] as string}
                  onChange={(e) => setForm((p) => ({ ...p, [field]: e.target.value }))} />
              </div>
            ))}
            <div className="space-y-1.5">
              <Label>Categories</Label>
              <div className="flex flex-wrap gap-1.5">
                {CATEGORIES.map((cat) => (
                  <button key={cat} type="button" onClick={() => toggleCat(cat)}
                    className={`rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors ${form.categories.includes(cat) ? 'border-primary bg-primary text-primary-foreground' : 'border-border text-muted-foreground hover:border-primary/50'}`}>
                    {cat}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={handleSave}>{editing ? 'Save Changes' : 'Add Supplier'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => setDeleteTarget(null)}>
          <div className="w-full max-w-sm rounded-2xl bg-card p-6 shadow-xl ring-1 ring-foreground/10" onClick={(e) => e.stopPropagation()}>
            <button className="absolute right-4 top-4 text-muted-foreground hover:text-foreground" onClick={() => setDeleteTarget(null)}><X className="size-4" /></button>
            <h3 className="mb-2 font-semibold">Remove Supplier</h3>
            <p className="mb-5 text-sm text-muted-foreground">Are you sure you want to remove <strong className="text-foreground">{deleteTarget.name}</strong>? This cannot be undone.</p>
            <div className="flex gap-2">
              <Button variant="outline" className="flex-1" onClick={() => setDeleteTarget(null)}>Cancel</Button>
              <Button variant="destructive" className="flex-1" onClick={confirmDelete}>Remove</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
