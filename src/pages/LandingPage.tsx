import { Link, useNavigate } from 'react-router-dom'
import {
  ShoppingBag,
  Truck,
  ShieldCheck,
  RotateCcw,
  HeadphonesIcon,
  ArrowRight,
  PackageSearch,
  Plus,
} from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ProductCard } from '@/components/products/ProductCard'
import { ProductImage } from '@/components/products/ProductImage'
import { useProductStore } from '@/store/productStore'
import { useAuthStore } from '@/store/authStore'
import { cn } from '@/lib/utils'

const FEATURES = [
  { icon: Truck, title: 'Free Shipping', desc: 'On orders over ₱500' },
  { icon: ShieldCheck, title: 'Secure Payment', desc: '100% protected' },
  { icon: RotateCcw, title: 'Easy Returns', desc: '30-day policy' },
  { icon: HeadphonesIcon, title: '24/7 Support', desc: 'Always here for you' },
]

const CATEGORY_SEEDS: Record<string, string> = {
  Electronics: 'cat-elec',
  Clothing: 'cat-cloth',
  Beauty: 'cat-beauty',
  'Home & Living': 'cat-home',
  Sports: 'cat-sports',
  Books: 'cat-books',
  'Food & Beverage': 'cat-food',
  Toys: 'cat-toys',
  Other: 'cat-other',
}

export function LandingPage() {
  const products = useProductStore((s) => s.products)
  const isAdmin = useAuthStore((s) => s.currentUser?.role === 'admin')
  const navigate = useNavigate()

  const featured = products.slice(0, 4)

  // Derive unique categories that actually have products
  const activeCategories = Array.from(new Set(products.map((p) => p.category))).filter(Boolean)

  return (
    <div className="overflow-x-hidden">
      {/* ── Hero ── */}
      <section className="relative flex min-h-[90vh] items-center overflow-hidden">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -right-48 -top-32 size-[600px] rounded-full bg-primary/8 blur-3xl" />
          <div className="absolute -bottom-24 -left-32 size-[500px] rounded-full bg-primary/6 blur-3xl" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            {/* Left */}
            <div>
              <Badge variant="secondary" className="mb-5 gap-1.5 text-xs">
                <ShoppingBag className="size-3" />
                New Season Arrivals
              </Badge>
              <h1 className="mb-5 text-4xl font-bold leading-[1.15] tracking-tight sm:text-5xl lg:text-6xl">
                Discover Quality{' '}
                <span className="text-primary">Products</span> for Every Lifestyle
              </h1>
              <p className="mb-8 max-w-lg text-base leading-relaxed text-muted-foreground sm:text-lg">
                Shop the latest trends in electronics, clothing, beauty, and more at
                Threadobe — your neighborhood's favorite online store.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link
                  to="/shop"
                  className={cn(buttonVariants({ size: 'lg' }), 'gap-2 px-6')}
                >
                  Shop Now <ArrowRight className="size-4" />
                </Link>
                <Link
                  to="/about"
                  className={cn(buttonVariants({ variant: 'outline', size: 'lg' }), 'px-6')}
                >
                  Learn More
                </Link>
              </div>

              {/* Stats */}
              {products.length > 0 && (
                <div className="mt-12 grid grid-cols-3 gap-6 border-t pt-8">
                  {[
                    { value: `${products.length}+`, label: 'Products' },
                    { value: `${activeCategories.length}`, label: 'Categories' },
                    { value: `${products.filter((p) => p.stock > 0).length}`, label: 'In Stock' },
                  ].map((s) => (
                    <div key={s.label}>
                      <p className="text-2xl font-bold text-foreground sm:text-3xl">{s.value}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">{s.label}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Right — product image mosaic (only when products exist) */}
            {featured.length > 0 && (
              <div className="hidden gap-4 lg:grid lg:grid-cols-2">
                {featured.map((p, i) => (
                  <div
                    key={p.id}
                    className={cn(
                      'overflow-hidden rounded-2xl shadow-md ring-1 ring-foreground/8',
                      i === 0 ? 'col-span-2' : '',
                    )}
                  >
                    <ProductImage
                      productId={p.id}
                      imageUrl={p.imageUrl}
                      alt={p.name}
                      className="aspect-[4/3] size-full object-cover"
                      width={400}
                      height={300}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ── Features strip ── */}
      <section className="border-y bg-card">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
          <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
            {FEATURES.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="flex items-center gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                  <Icon className="size-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-semibold">{title}</p>
                  <p className="text-xs text-muted-foreground">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Featured Products ── */}
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <p className="mb-1 text-xs font-semibold uppercase tracking-widest text-primary">
                Handpicked
              </p>
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                Featured Products
              </h2>
            </div>
            {featured.length > 0 && (
              <Link
                to="/shop"
                className={cn(
                  buttonVariants({ variant: 'ghost', size: 'sm' }),
                  'gap-1.5 text-muted-foreground',
                )}
              >
                View all <ArrowRight className="size-3.5" />
              </Link>
            )}
          </div>

          {featured.length > 0 ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {featured.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border py-20 text-center">
              <div className="mb-4 flex size-16 items-center justify-center rounded-2xl bg-muted">
                <PackageSearch className="size-8 text-muted-foreground" />
              </div>
              <h3 className="mb-1.5 text-base font-semibold">No products yet</h3>
              <p className="mb-6 max-w-xs text-sm text-muted-foreground">
                {isAdmin
                  ? 'Add your first product and it will appear here instantly.'
                  : 'Products will appear here once the store is stocked. Check back soon!'}
              </p>
              {isAdmin ? (
                <button
                  onClick={() => navigate('/shop', { state: { openAddProduct: true } })}
                  className={cn(buttonVariants({ size: 'sm' }), 'gap-1.5')}
                >
                  <Plus className="size-3.5" />
                  Add First Product
                </button>
              ) : (
                <Link to="/shop" className={cn(buttonVariants({ variant: 'outline', size: 'sm' }))}>
                  Browse Shop
                </Link>
              )}
            </div>
          )}
        </div>
      </section>

      {/* ── Shop by Category — only shown when products exist ── */}
      {activeCategories.length > 0 && (
        <section className="bg-muted/40 py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="mb-8 text-center">
              <p className="mb-1 text-xs font-semibold uppercase tracking-widest text-primary">
                Browse
              </p>
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                Shop by Category
              </h2>
            </div>
            <div
              className={cn(
                'grid gap-4',
                activeCategories.length === 1
                  ? 'grid-cols-1 max-w-xs mx-auto'
                  : activeCategories.length === 2
                    ? 'grid-cols-2 max-w-sm mx-auto'
                    : activeCategories.length <= 4
                      ? 'grid-cols-2 sm:grid-cols-4'
                      : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-6',
              )}
            >
              {activeCategories.map((cat) => (
                <Link
                  key={cat}
                  to={`/shop?cat=${encodeURIComponent(cat)}`}
                  className="group relative overflow-hidden rounded-xl shadow-sm ring-1 ring-foreground/8 transition-transform hover:-translate-y-0.5 hover:shadow-md"
                >
                  <img
                    src={`https://picsum.photos/seed/${CATEGORY_SEEDS[cat] ?? cat}/300/200`}
                    alt={cat}
                    className="aspect-square size-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 flex items-end bg-gradient-to-t from-black/60 to-transparent p-3">
                    <span className="text-xs font-semibold leading-tight text-white">{cat}</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── CTA Banner ── */}
      <section className="bg-primary/10 py-20">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
          <h2 className="mb-4 text-3xl font-bold tracking-tight sm:text-4xl">
            Start Your Shopping Journey Today
          </h2>
          <p className="mb-8 text-muted-foreground">
            Join thousands of happy customers. Create an account to get exclusive deals,
            track your orders, and enjoy a seamless shopping experience.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              to="/register"
              className={cn(buttonVariants({ size: 'lg' }), 'gap-2 px-8')}
            >
              Get Started Free
            </Link>
            <Link
              to="/shop"
              className={cn(buttonVariants({ variant: 'outline', size: 'lg' }), 'px-8')}
            >
              Browse Products
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
