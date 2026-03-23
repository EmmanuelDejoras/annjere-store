import { ShoppingCart, Pencil, Trash2 } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Card, CardContent, CardFooter } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useAuthStore } from '@/store/authStore'
import { useCartStore } from '@/store/cartStore'
import { formatPrice } from '@/lib/utils'
import type { Product } from '@/types/product'

interface ProductCardProps {
  product: Product
  onEdit?: (product: Product) => void
  onDelete?: (product: Product) => void
}

function StockBadge({ stock }: { stock: number }) {
  if (stock === 0)
    return (
      <Badge variant="destructive" className="text-[10px]">
        Out of Stock
      </Badge>
    )
  if (stock <= 5)
    return (
      <Badge variant="outline" className="border-amber-400/60 text-[10px] text-amber-600 dark:text-amber-400">
        Low Stock ({stock})
      </Badge>
    )
  return (
    <Badge variant="outline" className="border-green-500/40 text-[10px] text-green-600 dark:text-green-400">
      In Stock
    </Badge>
  )
}

import { ProductImage } from './ProductImage'

export function ProductCard({ product, onEdit, onDelete }: ProductCardProps) {
  const isAdmin = useAuthStore((s) => s.currentUser?.role === 'admin')
  const addItem = useCartStore((s) => s.addItem)
  const navigate = useNavigate()

  const handleAddToCart = () => {
    if (product.stock === 0) {
      toast.error('Out of stock', { description: 'This item is currently unavailable.' })
      return
    }
    addItem(product.id)
    toast.success('Added to cart!', { description: `"${product.name}" added to your basket.` })
  }

  const handleBuyNow = () => {
    if (product.stock === 0) {
      toast.error('Out of stock', { description: 'This item is currently unavailable.' })
      return
    }
    addItem(product.id)
    navigate('/checkout')
  }

  return (
    <Card className="group transition-shadow duration-200 hover:shadow-md">
      {/* Image */}
      <div className="relative aspect-[4/3] overflow-hidden rounded-t-xl bg-muted">
        <ProductImage
          productId={product.id}
          imageUrl={product.imageUrl}
          alt={product.name}
          className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
          width={400}
          height={300}
        />
        {product.category && (
          <div className="absolute left-2.5 top-2.5">
            <Badge
              variant="secondary"
              className="border-0 bg-black/50 text-[11px] text-white backdrop-blur-sm"
            >
              {product.category}
            </Badge>
          </div>
        )}
      </div>

      {/* Content */}
      <CardContent className="pb-1 pt-3">
        <div className="mb-1 flex items-start justify-between gap-2">
          <h3
            className="line-clamp-1 text-sm font-semibold leading-snug"
            title={product.name}
          >
            {product.name}
          </h3>
          <span className="shrink-0 text-sm font-bold text-primary">
            {formatPrice(product.price)}
          </span>
        </div>
        {product.description && (
          <p className="line-clamp-2 text-xs text-muted-foreground">
            {product.description}
          </p>
        )}
        {!isAdmin && (
          <div className="mt-2">
            <StockBadge stock={product.stock ?? 0} />
          </div>
        )}
      </CardContent>

      {/* Footer — admin vs user */}
      <CardFooter className="gap-2">
        {isAdmin ? (
          <>
            <Button
              variant="outline"
              size="sm"
              className="flex-1 gap-1.5"
              onClick={() => onEdit?.(product)}
            >
              <Pencil className="size-3.5" />
              Edit
            </Button>
            <Button
              variant="destructive"
              size="sm"
              className="flex-1 gap-1.5"
              onClick={() => onDelete?.(product)}
            >
              <Trash2 className="size-3.5" />
              Delete
            </Button>
          </>
        ) : (
          <>
            <Button
              variant="outline"
              size="sm"
              className="flex-1"
              onClick={handleBuyNow}
              disabled={product.stock === 0}
            >
              Buy Now
            </Button>
            <Button
              size="sm"
              className="flex-1 gap-1.5"
              onClick={handleAddToCart}
              disabled={product.stock === 0}
            >
              <ShoppingCart className="size-3.5" />
              Add to Cart
            </Button>
          </>
        )}
      </CardFooter>
    </Card>
  )
}
