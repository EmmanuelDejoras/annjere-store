import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { Star, ShoppingCart, ArrowLeft, Package } from 'lucide-react'
import { toast } from 'sonner'
import { useProductStore } from '@/store/productStore'
import { useAuthStore } from '@/store/authStore'
import { useCartStore } from '@/store/cartStore'
import { useReviewStore } from '@/store/reviewStore'
import { ProductImage } from '@/components/products/ProductImage'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { buttonVariants } from '@/components/ui/button'
import { cn, formatPrice } from '@/lib/utils'

function StarRating({ rating, size = 'sm' }: { rating: number; size?: 'sm' | 'lg' }) {
  const s = size === 'lg' ? 'size-5' : 'size-3.5'
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={cn(s, i < rating ? 'fill-amber-400 text-amber-400' : 'fill-muted text-muted-foreground')}
        />
      ))}
    </div>
  )
}

function StarInput({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const [hover, setHover] = useState(0)
  return (
    <div className="flex gap-1">
      {Array.from({ length: 5 }).map((_, i) => (
        <button
          key={i}
          type="button"
          onClick={() => onChange(i + 1)}
          onMouseEnter={() => setHover(i + 1)}
          onMouseLeave={() => setHover(0)}
          className="transition-transform hover:scale-110"
        >
          <Star
            className={cn(
              'size-6',
              (hover || value) > i
                ? 'fill-amber-400 text-amber-400'
                : 'fill-muted text-muted-foreground',
            )}
          />
        </button>
      ))}
    </div>
  )
}

export function ProductDetailPage() {
  const { id } = useParams<{ id: string }>()
  const products = useProductStore((s) => s.products)
  const product = products.find((p) => p.id === id)
  const { currentUser } = useAuthStore()
  const addItem = useCartStore((s) => s.addItem)
  const { addReview, getProductReviews, getUserReviewForProduct } = useReviewStore()

  const [qty, setQty] = useState(1)
  const [reviewRating, setReviewRating] = useState(0)
  const [reviewComment, setReviewComment] = useState('')
  const [reviewError, setReviewError] = useState('')

  if (!product) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
        <Package className="size-16 text-muted-foreground" />
        <h2 className="text-xl font-semibold">Product not found</h2>
        <Link to="/shop" className={buttonVariants({ variant: 'outline' })}>
          Back to Shop
        </Link>
      </div>
    )
  }

  const productReviews = getProductReviews(product.id)
  const avgRating =
    productReviews.length > 0
      ? productReviews.reduce((sum, r) => sum + r.rating, 0) / productReviews.length
      : 0
  const userAlreadyReviewed = currentUser
    ? !!getUserReviewForProduct(currentUser.id, product.id)
    : false

  const handleAddToCart = () => {
    if (product.stock === 0) {
      toast.error('Out of stock')
      return
    }
    addItem(product.id, qty)
    toast.success('Added to cart!', { description: `${qty}x "${product.name}" added to your basket.` })
  }

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault()
    setReviewError('')
    if (!currentUser) { setReviewError('Please sign in to leave a review.'); return }
    if (reviewRating === 0) { setReviewError('Please select a star rating.'); return }
    if (!reviewComment.trim()) { setReviewError('Please write a comment.'); return }
    addReview({
      productId: product.id,
      userId: currentUser.id,
      userName: currentUser.name,
      rating: reviewRating,
      comment: reviewComment.trim(),
    })
    toast.success('Review submitted!', { description: 'Thank you for your feedback.' })
    setReviewRating(0)
    setReviewComment('')
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <Link
        to="/shop"
        className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }), 'mb-6 gap-1.5 text-muted-foreground')}
      >
        <ArrowLeft className="size-3.5" /> Back to Shop
      </Link>

      {/* Product info */}
      <div className="grid gap-10 lg:grid-cols-2">
        {/* Image */}
        <div className="overflow-hidden rounded-2xl bg-muted shadow-sm ring-1 ring-foreground/8">
          <ProductImage
            productId={product.id}
            imageUrl={product.imageUrl}
            alt={product.name}
            className="aspect-[4/3] size-full object-cover"
            width={600}
            height={450}
          />
        </div>

        {/* Details */}
        <div className="flex flex-col">
          {product.category && (
            <Badge variant="secondary" className="mb-3 w-fit">{product.category}</Badge>
          )}
          <h1 className="mb-2 text-2xl font-bold tracking-tight sm:text-3xl">{product.name}</h1>

          {/* Rating summary */}
          {productReviews.length > 0 && (
            <div className="mb-3 flex items-center gap-2">
              <StarRating rating={Math.round(avgRating)} />
              <span className="text-sm text-muted-foreground">
                {avgRating.toFixed(1)} ({productReviews.length} review{productReviews.length !== 1 ? 's' : ''})
              </span>
            </div>
          )}

          <p className="mb-5 text-3xl font-bold text-primary">{formatPrice(product.price)}</p>

          {product.description && (
            <p className="mb-6 leading-relaxed text-muted-foreground">{product.description}</p>
          )}

          {/* Stock */}
          <div className="mb-6 flex items-center gap-2">
            {product.stock === 0 ? (
              <Badge variant="destructive">Out of Stock</Badge>
            ) : product.stock <= 5 ? (
              <Badge variant="outline" className="border-amber-400/60 text-amber-600">
                Low Stock — only {product.stock} left
              </Badge>
            ) : (
              <Badge variant="outline" className="border-green-500/40 text-green-600">
                In Stock ({product.stock} available)
              </Badge>
            )}
          </div>

          {/* Qty + Add to Cart */}
          <div className="flex items-center gap-3">
            <div className="flex items-center rounded-lg border border-border overflow-hidden">
              <button
                className="flex size-8 items-center justify-center text-muted-foreground hover:bg-muted transition-colors disabled:opacity-50"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                disabled={qty <= 1}
              >
                –
              </button>
              <span className="flex min-w-10 items-center justify-center text-sm font-medium">
                {qty}
              </span>
              <button
                className="flex size-8 items-center justify-center text-muted-foreground hover:bg-muted transition-colors disabled:opacity-50"
                onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
                disabled={qty >= product.stock}
              >
                +
              </button>
            </div>
            <Button
              size="lg"
              className="flex-1 gap-2"
              onClick={handleAddToCart}
              disabled={product.stock === 0}
            >
              <ShoppingCart className="size-4" />
              Add to Cart
            </Button>
          </div>
        </div>
      </div>

      <Separator className="my-12" />

      {/* Reviews section */}
      <div className="grid gap-10 lg:grid-cols-3">
        {/* Review list */}
        <div className="lg:col-span-2">
          <h2 className="mb-6 text-xl font-bold">
            Customer Reviews
            {productReviews.length > 0 && (
              <span className="ml-2 text-sm font-normal text-muted-foreground">
                ({productReviews.length})
              </span>
            )}
          </h2>
          {productReviews.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No reviews yet. Be the first to share your experience!
            </p>
          ) : (
            <div className="space-y-5">
              {productReviews.map((review) => (
                <div key={review.id} className="rounded-xl border border-border/60 p-4">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold">{review.userName}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(review.createdAt).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </p>
                    </div>
                    <StarRating rating={review.rating} />
                  </div>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {review.comment}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Write a review */}
        <div>
          <h3 className="mb-4 text-base font-semibold">Write a Review</h3>
          {!currentUser ? (
            <div className="rounded-xl border border-dashed border-border p-5 text-center">
              <p className="mb-3 text-sm text-muted-foreground">
                Sign in to leave a review
              </p>
              <Link to="/login" className={buttonVariants({ size: 'sm' })}>
                Sign In
              </Link>
            </div>
          ) : userAlreadyReviewed ? (
            <div className="rounded-xl border border-dashed border-green-500/40 bg-green-50/50 p-5 text-center dark:bg-green-900/10">
              <p className="text-sm text-green-700 dark:text-green-400">
                You have already reviewed this product. Thank you!
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmitReview} className="space-y-4">
              <div className="space-y-1.5">
                <Label>Your Rating</Label>
                <StarInput value={reviewRating} onChange={setReviewRating} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="review-comment">Your Review</Label>
                <Textarea
                  id="review-comment"
                  placeholder="Share your experience with this product…"
                  rows={4}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  className="resize-none"
                />
              </div>
              {reviewError && (
                <p className="text-xs text-destructive">{reviewError}</p>
              )}
              <Button type="submit" className="w-full">
                Submit Review
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
