import { useState } from 'react'
import { ClipboardList, ChevronDown, ChevronUp } from 'lucide-react'
import { ProductImage } from '@/components/products/ProductImage'
import { toast } from 'sonner'
import { useOrderStore } from '@/store/orderStore'
import { ORDER_STATUSES } from '@/types/order'
import type { OrderStatus } from '@/types/order'
import { Badge } from '@/components/ui/badge'
import { cn, formatPrice } from '@/lib/utils'

const STATUS_STYLES: Record<OrderStatus, string> = {
  pending: 'border-amber-400/60 text-amber-600 dark:text-amber-400',
  confirmed: 'border-blue-400/60 text-blue-600 dark:text-blue-400',
  processing: 'border-purple-400/60 text-purple-600 dark:text-purple-400',
  shipped: 'border-primary/60 text-primary',
  delivered: 'border-green-500/40 text-green-600 dark:text-green-400',
  cancelled: 'border-destructive/40 text-destructive',
}

const TABS: { value: 'all' | OrderStatus; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'processing', label: 'Processing' },
  { value: 'shipped', label: 'Shipped' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
]

export function AdminOrdersPage() {
  const { orders, updateOrderStatus } = useOrderStore()
  const [tab, setTab] = useState<'all' | OrderStatus>('all')
  const [expanded, setExpanded] = useState<string | null>(null)

  const filtered = tab === 'all' ? orders : orders.filter((o) => o.status === tab)
  const sorted = [...filtered].sort((a, b) => b.createdAt - a.createdAt)

  const stats = {
    all: orders.length,
    pending: orders.filter((o) => o.status === 'pending').length,
    shipped: orders.filter((o) => o.status === 'shipped').length,
    delivered: orders.filter((o) => o.status === 'delivered').length,
  }

  const handleStatusChange = (orderId: string, status: OrderStatus, customerName: string) => {
    updateOrderStatus(orderId, status)
    toast.success('Order status updated', { description: `${customerName}'s order is now "${status}".` })
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex items-center gap-3">
        <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10">
          <ClipboardList className="size-5 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">All Orders</h1>
          <p className="text-sm text-muted-foreground">Manage and track all customer orders</p>
        </div>
      </div>

      {/* Stats */}
      <div className="mb-6 grid grid-cols-4 gap-3">
        {[
          { label: 'Total', value: stats.all },
          { label: 'Pending', value: stats.pending, color: 'text-amber-600' },
          { label: 'Shipped', value: stats.shipped, color: 'text-primary' },
          { label: 'Delivered', value: stats.delivered, color: 'text-green-600' },
        ].map((s) => (
          <div key={s.label} className="rounded-xl border border-border/60 p-3 text-center">
            <p className={cn('text-xl font-bold sm:text-2xl', s.color ?? 'text-foreground')}>{s.value}</p>
            <p className="text-xs text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Status tabs */}
      <div className="mb-4 flex gap-1 overflow-x-auto pb-1">
        {TABS.map((t) => (
          <button
            key={t.value}
            onClick={() => setTab(t.value)}
            className={cn(
              'shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors',
              tab === t.value ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:text-foreground',
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {sorted.length === 0 ? (
        <p className="py-12 text-center text-sm text-muted-foreground">No orders found.</p>
      ) : (
        <div className="space-y-3">
          {sorted.map((order) => (
            <div key={order.id} className="overflow-hidden rounded-xl border border-border/60">
              <button
                className="flex w-full items-center justify-between gap-3 p-4 text-left hover:bg-muted/40 transition-colors"
                onClick={() => setExpanded(expanded === order.id ? null : order.id)}
              >
                <div className="flex flex-1 flex-wrap items-center gap-3 min-w-0">
                  <span className="font-mono text-xs font-semibold text-muted-foreground">{order.id.slice(0, 12)}…</span>
                  <span className="truncate text-sm font-medium">{order.userName}</span>
                  <Badge variant="outline" className={cn('text-xs shrink-0', STATUS_STYLES[order.status])}>
                    {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                  </Badge>
                  <span className="hidden text-xs text-muted-foreground sm:block">
                    {new Date(order.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </span>
                  <span className="ml-auto text-sm font-bold text-primary shrink-0">{formatPrice(order.total)}</span>
                </div>
                {expanded === order.id ? <ChevronUp className="size-4 shrink-0 text-muted-foreground" /> : <ChevronDown className="size-4 shrink-0 text-muted-foreground" />}
              </button>

              {expanded === order.id && (
                <div className="border-t border-border/60 px-4 pb-5 pt-4 space-y-4">
                  {/* Items */}
                  <div className="space-y-2">
                    {order.items.map((item) => (
                      <div key={item.productId} className="flex items-center gap-3">
                        <ProductImage productId={item.productId} imageUrl={item.imageUrl} alt={item.productName} className="size-10 rounded-md object-cover" width={60} height={45} />
                        <div className="flex-1 min-w-0">
                          <p className="truncate text-sm font-medium">{item.productName}</p>
                          <p className="text-xs text-muted-foreground">Qty: {item.quantity} × {formatPrice(item.price)}</p>
                        </div>
                        <p className="shrink-0 text-sm font-semibold">{formatPrice(item.price * item.quantity)}</p>
                      </div>
                    ))}
                  </div>

                  {/* Customer + address */}
                  <div className="grid gap-3 text-xs sm:grid-cols-2">
                    <div>
                      <p className="mb-1 font-semibold uppercase tracking-wider text-muted-foreground">Customer</p>
                      <p className="font-medium">{order.userName}</p>
                      <p className="text-muted-foreground">{order.userEmail}</p>
                    </div>
                    <div>
                      <p className="mb-1 font-semibold uppercase tracking-wider text-muted-foreground">Ship To</p>
                      <p>{order.shippingAddress.fullName}</p>
                      <p className="text-muted-foreground">{order.shippingAddress.address}, {order.shippingAddress.city}</p>
                      <p className="text-muted-foreground">{order.shippingAddress.phone}</p>
                    </div>
                  </div>

                  {/* Status update */}
                  <div>
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Update Status</p>
                    <div className="flex flex-wrap gap-1.5">
                      {ORDER_STATUSES.map(({ value, label }) => (
                        <button
                          key={value}
                          onClick={() => handleStatusChange(order.id, value, order.userName)}
                          className={cn(
                            'rounded-full border px-3 py-1 text-xs font-medium transition-colors',
                            order.status === value
                              ? 'border-primary bg-primary text-primary-foreground'
                              : 'border-border text-muted-foreground hover:border-primary/50',
                          )}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
