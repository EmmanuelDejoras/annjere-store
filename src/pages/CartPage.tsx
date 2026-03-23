import { Link } from 'react-router-dom'
import { ShoppingCart, Trash2, Plus, Minus, ShoppingBag, ArrowRight } from 'lucide-react'
import { useCartStore } from '@/store/cartStore'
import { useProductStore } from '@/store/productStore'
import { useAuthStore } from '@/store/authStore'
import { ProductImage } from '@/components/products/ProductImage'
import { buttonVariants } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { cn, formatPrice } from '@/lib/utils'

export function CartPage() {
  const { items, removeItem, updateQuantity, clearCart } = useCartStore()
  const products = useProductStore((s) => s.products)
  const currentUser = useAuthStore((s) => s.currentUser)

  const cartProducts = items
    .map((item) => {
      const product = products.find((p) => p.id === item.productId)
      return product ? { ...item, product } : null
    })
    .filter(Boolean) as Array<{ productId: string; quantity: number; product: ReturnType<typeof useProductStore.getState>['products'][0] }>

  const subtotal = cartProducts.reduce((sum, { product, quantity }) => sum + product.price * quantity, 0)
  const shipping = subtotal > 500 ? 0 : 50
  const total = subtotal + shipping

  if (items.length === 0) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-5 px-4">
        <div className="flex size-24 items-center justify-center rounded-full bg-muted">
          <ShoppingCart className="size-10 text-muted-foreground" />
        </div>
        <div className="text-center">
          <h2 className="mb-1 text-xl font-bold">Your cart is empty</h2>
          <p className="text-sm text-muted-foreground">Looks like you haven't added anything yet.</p>
        </div>
        <Link to="/shop" className={cn(buttonVariants({ size: 'lg' }), 'gap-2')}>
          <ShoppingBag className="size-4" />
          Start Shopping
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Your Cart</h1>
          <p className="text-sm text-muted-foreground">{items.length} item{items.length !== 1 ? 's' : ''}</p>
        </div>
        <button onClick={clearCart} className="text-xs text-muted-foreground hover:text-destructive transition-colors">
          Clear all
        </button>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Items */}
        <div className="space-y-4 lg:col-span-2">
          {cartProducts.map(({ product, quantity }) => (
            <div key={product.id} className="flex gap-4 rounded-xl border border-border/60 p-4">
              <ProductImage
                productId={product.id}
                imageUrl={product.imageUrl}
                alt={product.name}
                className="size-20 shrink-0 rounded-lg object-cover"
                width={200}
                height={150}
              />
              <div className="flex flex-1 flex-col gap-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <Link to={`/product/${product.id}`} className="text-sm font-semibold hover:text-primary transition-colors">
                      {product.name}
                    </Link>
                    <p className="text-xs text-muted-foreground">{product.category}</p>
                  </div>
                  <p className="shrink-0 text-sm font-bold text-primary">
                    {formatPrice(product.price * quantity)}
                  </p>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center overflow-hidden rounded-md border border-border">
                    <button
                      className="flex size-7 items-center justify-center text-muted-foreground hover:bg-muted transition-colors"
                      onClick={() => updateQuantity(product.id, quantity - 1)}
                    >
                      <Minus className="size-3" />
                    </button>
                    <span className="flex min-w-8 items-center justify-center text-xs font-medium">
                      {quantity}
                    </span>
                    <button
                      className="flex size-7 items-center justify-center text-muted-foreground hover:bg-muted transition-colors"
                      onClick={() => updateQuantity(product.id, quantity + 1)}
                      disabled={quantity >= product.stock}
                    >
                      <Plus className="size-3" />
                    </button>
                  </div>
                  <button
                    onClick={() => removeItem(product.id)}
                    className="flex items-center gap-1 text-xs text-muted-foreground hover:text-destructive transition-colors"
                  >
                    <Trash2 className="size-3.5" />
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Order summary */}
        <div className="lg:col-span-1">
          <div className="sticky top-20 rounded-xl border border-border/60 p-5">
            <h2 className="mb-4 text-base font-semibold">Order Summary</h2>
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Shipping</span>
                <span>{shipping === 0 ? <span className="text-green-600">Free</span> : formatPrice(shipping)}</span>
              </div>
              {shipping > 0 && (
                <p className="text-xs text-muted-foreground">Free shipping on orders over ₱500</p>
              )}
              <Separator />
              <div className="flex justify-between text-base font-bold">
                <span>Total</span>
                <span className="text-primary">{formatPrice(total)}</span>
              </div>
            </div>

            <div className="mt-5 space-y-2">
              {currentUser ? (
                <Link to="/checkout" className={cn(buttonVariants({ size: 'lg' }), 'w-full gap-2')}>
                  Proceed to Checkout <ArrowRight className="size-4" />
                </Link>
              ) : (
                <>
                  <Link to="/login" className={cn(buttonVariants({ size: 'lg' }), 'w-full gap-2')}>
                    Sign In to Checkout
                  </Link>
                  <p className="text-center text-xs text-muted-foreground">
                    Don't have an account?{' '}
                    <Link to="/register" className="text-primary hover:underline">Register</Link>
                  </p>
                </>
              )}
              <Link to="/shop" className={cn(buttonVariants({ variant: 'outline', size: 'sm' }), 'w-full')}>
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
