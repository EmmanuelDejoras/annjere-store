import { Link } from 'react-router-dom'
import { Package, ShoppingBag, ChevronDown, ChevronUp } from 'lucide-react'
import { ProductImage } from '@/components/products/ProductImage'
import { useState, useMemo } from 'react'
import { useOrderStore } from '@/store/orderStore'
import { useAuthStore } from '@/store/authStore'
import { Badge } from '@/components/ui/badge'
import { buttonVariants } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import type { OrderStatus } from '@/types/order'
import { cn, formatPrice } from '@/lib/utils'

const STATUS_STYLES: Record<OrderStatus, string> = {
  pending: 'border-amber-400/60 text-amber-600 dark:text-amber-400',
  confirmed: 'border-blue-400/60 text-blue-600 dark:text-blue-400',
  processing: 'border-purple-400/60 text-purple-600 dark:text-purple-400',
  shipped: 'border-primary/60 text-primary',
  delivered: 'border-green-500/40 text-green-600 dark:text-green-400',
  cancelled: 'border-destructive/40 text-destructive',
}

export function OrdersPage() {
  const currentUser = useAuthStore((s) => s.currentUser)
  const ordersRaw = useOrderStore((s) => s.orders)
  const orders = useMemo(
    () =>
      ordersRaw
        .filter((o) => o.userId === currentUser?.id)
        .sort((a, b) => b.createdAt - a.createdAt),
    [ordersRaw, currentUser?.id],
  )
  const [expanded, setExpanded] = useState<string | null>(null)

  if (orders.length === 0) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-5 px-4">
        <div className="flex size-24 items-center justify-center rounded-full bg-muted">
          <Package className="size-10 text-muted-foreground" />
        </div>
        <div className="text-center">
          <h2 className="mb-1 text-xl font-bold">No orders yet</h2>
          <p className="text-sm text-muted-foreground">You haven't placed any orders yet.</p>
        </div>
        <Link to="/shop" className={cn(buttonVariants({ size: 'lg' }), 'gap-2')}>
          <ShoppingBag className="size-4" />
          Shop Now
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">My Orders</h1>
        <p className="text-sm text-muted-foreground">{orders.length} order{orders.length !== 1 ? 's' : ''}</p>
      </div>

      <div className="space-y-4">
        {orders.map((order) => (
          <div key={order.id} className="rounded-xl border border-border/60 overflow-hidden">
            {/* Header row */}
            <button
              className="flex w-full items-center justify-between gap-4 p-4 text-left hover:bg-muted/40 transition-colors"
              onClick={() => setExpanded(expanded === order.id ? null : order.id)}
            >
              <div className="flex flex-1 flex-wrap items-center gap-3">
                <div>
                  <p className="text-xs text-muted-foreground">Order</p>
                  <p className="font-mono text-xs font-semibold">{order.id.slice(0, 14)}…</p>
                </div>
                <Badge variant="outline" className={cn('text-xs', STATUS_STYLES[order.status])}>
                  {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                </Badge>
                <span className="hidden text-xs text-muted-foreground sm:block">
                  {new Date(order.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                </span>
                <span className="ml-auto text-sm font-bold text-primary">{formatPrice(order.total)}</span>
              </div>
              {expanded === order.id ? (
                <ChevronUp className="size-4 shrink-0 text-muted-foreground" />
              ) : (
                <ChevronDown className="size-4 shrink-0 text-muted-foreground" />
              )}
            </button>

            {/* Expanded details */}
            {expanded === order.id && (
              <div className="border-t border-border/60 px-4 pb-4 pt-3">
                {/* Items */}
                <div className="mb-4 space-y-3">
                  {order.items.map((item) => (
                    <div key={item.productId} className="flex items-center gap-3">
                      <ProductImage productId={item.productId} imageUrl={item.imageUrl} alt={item.productName} className="size-12 rounded-lg object-cover" width={80} height={60} />
                      <div className="flex-1 min-w-0">
                        <p className="truncate text-sm font-medium">{item.productName}</p>
                        <p className="text-xs text-muted-foreground">Qty: {item.quantity} × {formatPrice(item.price)}</p>
                      </div>
                      <p className="shrink-0 text-sm font-semibold">{formatPrice(item.price * item.quantity)}</p>
                    </div>
                  ))}
                </div>

                <Separator className="my-3" />

                {/* Shipping address */}
                <div>
                  <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Shipping Address
                  </p>
                  <p className="text-sm">{order.shippingAddress.fullName}</p>
                  <p className="text-sm text-muted-foreground">
                    {order.shippingAddress.address}, {order.shippingAddress.city} {order.shippingAddress.zipCode}
                  </p>
                  <p className="text-sm text-muted-foreground">{order.shippingAddress.phone}</p>
                </div>

                {/* Order timeline hint */}
                <div className="mt-4 flex items-center gap-1 overflow-x-auto pb-1">
                  {(['pending', 'confirmed', 'processing', 'shipped', 'delivered'] as OrderStatus[]).map((s, i, arr) => {
                    const done = arr.indexOf(order.status as OrderStatus) >= i
                    return (
                      <div key={s} className="flex items-center gap-1 shrink-0">
                        <div className={cn('flex size-5 items-center justify-center rounded-full text-[10px] font-bold', done ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground')}>
                          {i + 1}
                        </div>
                        <span className={cn('text-[10px]', done ? 'text-foreground' : 'text-muted-foreground')}>
                          {s.charAt(0).toUpperCase() + s.slice(1)}
                        </span>
                        {i < arr.length - 1 && <div className={cn('h-px w-4 shrink-0', done ? 'bg-primary' : 'bg-border')} />}
                      </div>
                    )
                  })}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
