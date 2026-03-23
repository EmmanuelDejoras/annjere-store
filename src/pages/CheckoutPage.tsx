import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Package, ArrowLeft } from 'lucide-react'
import { toast } from 'sonner'
import { useCartStore } from '@/store/cartStore'
import { useProductStore } from '@/store/productStore'
import { useAuthStore } from '@/store/authStore'
import { useOrderStore } from '@/store/orderStore'
import { ProductImage } from '@/components/products/ProductImage'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { buttonVariants } from '@/components/ui/button'
import { cn, formatPrice } from '@/lib/utils'

const EMPTY = { fullName: '', address: '', city: '', zipCode: '', phone: '' }

export function CheckoutPage() {
  const navigate = useNavigate()
  const { items, clearCart } = useCartStore()
  const products = useProductStore((s) => s.products)
  const currentUser = useAuthStore((s) => s.currentUser)
  const placeOrder = useOrderStore((s) => s.placeOrder)

  const [form, setForm] = useState(EMPTY)
  const [errors, setErrors] = useState<Partial<typeof EMPTY>>({})
  const [loading, setLoading] = useState(false)

  const cartProducts = items
    .map((item) => {
      const p = products.find((p) => p.id === item.productId)
      return p ? { ...item, product: p } : null
    })
    .filter(Boolean) as Array<{ productId: string; quantity: number; product: typeof products[0] }>

  const subtotal = cartProducts.reduce((s, { product, quantity }) => s + product.price * quantity, 0)
  const shipping = subtotal > 500 ? 0 : 50
  const total = subtotal + shipping

  const set = (field: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((p) => ({ ...p, [field]: e.target.value }))
    if (errors[field]) setErrors((p) => ({ ...p, [field]: undefined }))
  }

  const validate = () => {
    const errs: Partial<typeof EMPTY> = {}
    if (!form.fullName.trim()) errs.fullName = 'Required'
    if (!form.address.trim()) errs.address = 'Required'
    if (!form.city.trim()) errs.city = 'Required'
    if (!form.zipCode.trim()) errs.zipCode = 'Required'
    if (!form.phone.trim()) errs.phone = 'Required'
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate() || !currentUser) return
    setLoading(true)
    await new Promise((r) => setTimeout(r, 600))
    placeOrder({
      userId: currentUser.id,
      userName: currentUser.name,
      userEmail: currentUser.email,
      items: cartProducts.map(({ product, quantity }) => ({
        productId: product.id,
        productName: product.name,
        price: product.price,
        quantity,
        imageUrl: product.imageUrl,
      })),
      total,
      shippingAddress: form,
    })
    clearCart()
    setLoading(false)
    toast.success('Order placed!', { description: 'Your order is being processed.' })
    navigate('/orders')
  }

  if (items.length === 0) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-4">
        <Package className="size-14 text-muted-foreground" />
        <p className="text-muted-foreground">Your cart is empty.</p>
        <Link to="/shop" className={buttonVariants()}>Shop Now</Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <Link to="/cart" className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }), 'mb-6 gap-1.5 text-muted-foreground')}>
        <ArrowLeft className="size-3.5" /> Back to Cart
      </Link>

      <h1 className="mb-8 text-2xl font-bold tracking-tight">Checkout</h1>

      <div className="grid gap-8 lg:grid-cols-5">
        {/* Shipping form */}
        <form onSubmit={handleSubmit} className="space-y-5 lg:col-span-3">
          <h2 className="text-base font-semibold">Shipping Address</h2>

          <div className="space-y-1.5">
            <Label htmlFor="fullName">Full Name</Label>
            <Input id="fullName" value={form.fullName} onChange={set('fullName')} placeholder="Juan dela Cruz" aria-invalid={!!errors.fullName} />
            {errors.fullName && <p className="text-xs text-destructive">{errors.fullName}</p>}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="address">Street Address</Label>
            <Input id="address" value={form.address} onChange={set('address')} placeholder="123 Mabini St, Brgy. 1" aria-invalid={!!errors.address} />
            {errors.address && <p className="text-xs text-destructive">{errors.address}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="city">City</Label>
              <Input id="city" value={form.city} onChange={set('city')} placeholder="Manila" aria-invalid={!!errors.city} />
              {errors.city && <p className="text-xs text-destructive">{errors.city}</p>}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="zipCode">ZIP Code</Label>
              <Input id="zipCode" value={form.zipCode} onChange={set('zipCode')} placeholder="1000" aria-invalid={!!errors.zipCode} />
              {errors.zipCode && <p className="text-xs text-destructive">{errors.zipCode}</p>}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="phone">Phone Number</Label>
            <Input id="phone" value={form.phone} onChange={set('phone')} placeholder="+63 912-345-6789" type="tel" aria-invalid={!!errors.phone} />
            {errors.phone && <p className="text-xs text-destructive">{errors.phone}</p>}
          </div>

          <Button type="submit" size="lg" className="w-full gap-2" disabled={loading}>
            {loading ? (
              <><span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />Processing…</>
            ) : (
              <>Place Order — {formatPrice(total)}</>
            )}
          </Button>
        </form>

        {/* Order summary */}
        <div className="lg:col-span-2">
          <div className="rounded-xl border border-border/60 p-5">
            <h2 className="mb-4 text-sm font-semibold">Order Summary</h2>
            <div className="space-y-3">
              {cartProducts.map(({ product, quantity }) => (
                <div key={product.id} className="flex items-center gap-3">
                  <ProductImage productId={product.id} imageUrl={product.imageUrl} alt={product.name} className="size-12 rounded-lg object-cover" width={80} height={60} />
                  <div className="flex-1 min-w-0">
                    <p className="truncate text-xs font-medium">{product.name}</p>
                    <p className="text-xs text-muted-foreground">×{quantity}</p>
                  </div>
                  <p className="shrink-0 text-xs font-semibold">{formatPrice(product.price * quantity)}</p>
                </div>
              ))}
            </div>
            <Separator className="my-4" />
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span><span>{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Shipping</span>
                <span>{shipping === 0 ? <span className="text-green-600">Free</span> : formatPrice(shipping)}</span>
              </div>
              <Separator />
              <div className="flex justify-between font-bold">
                <span>Total</span><span className="text-primary">{formatPrice(total)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
