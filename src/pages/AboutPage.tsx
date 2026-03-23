import { Link } from 'react-router-dom'
import { Heart, Target, Shield, Users, ArrowRight, PackageSearch } from 'lucide-react'
import teamImg1 from '@/assets/image5.png.jpeg'
import teamImg2 from '@/assets/image6.png.jpeg'
import teamImg3 from '@/assets/image7.png.jpeg'
import { Card, CardContent } from '@/components/ui/card'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { useProductStore } from '@/store/productStore'
import { useOrderStore } from '@/store/orderStore'
import { useReviewStore } from '@/store/reviewStore'
import { ProductImage } from '@/components/products/ProductImage'

const VALUES = [
  { icon: Heart, title: 'Customer First', desc: 'Every decision we make starts with our customers in mind.' },
  { icon: Target, title: 'Quality Always', desc: 'We hand-pick every product to ensure it meets our high standards.' },
  { icon: Shield, title: 'Trusted & Safe', desc: 'Secure payments, genuine products, and full buyer protection.' },
  { icon: Users, title: 'Community Driven', desc: 'Built by the community, for the community. Your feedback shapes us.' },
]

const TEAM = [
  { name: 'Annjerie B. Diamante', role: 'Manager', img: teamImg1, bio: 'Leads the team with passion and ensures every customer gets the best experience.' },
  { name: 'Ivy D. Talaid', role: 'Chief Executive Officer', img: teamImg2, bio: 'Visionary leader driving Threadobe\'s mission to bring quality products to every Filipino home.' },
  { name: 'Jona May A. Corteza', role: 'Supervisor', img: teamImg3, bio: 'Oversees daily operations and makes sure every order is handled with care and speed.' },
]

export function AboutPage() {
  const products = useProductStore((s) => s.products)
  const orders = useOrderStore((s) => s.orders)
  const reviews = useReviewStore((s) => s.reviews)

  // Real-time derived stats
  const productCount = products.length
  const happyCustomers = new Set(orders.map((o) => o.userId)).size
  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : null

  const stats = [
    { value: '2024', label: 'Founded' },
    {
      value: productCount > 0 ? `${productCount}+` : '0',
      label: 'Products Listed',
    },
    {
      value: happyCustomers > 0 ? `${happyCustomers.toLocaleString()}+` : '0',
      label: 'Happy Customers',
    },
    {
      value: avgRating ? `${avgRating}★` : '—',
      label: 'Average Rating',
    },
  ]

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-[oklch(0.20_0.04_60)] py-20 text-white">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -right-32 -top-32 size-[400px] rounded-full bg-primary/20 blur-3xl" />
          <div className="absolute -bottom-20 -left-20 size-[300px] rounded-full bg-primary/15 blur-3xl" />
        </div>
        <div className="relative mx-auto max-w-3xl px-4 text-center sm:px-6">
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-primary">Our Story</p>
          <h1 className="mb-5 text-3xl font-bold leading-tight tracking-tight sm:text-5xl">
            We're Building the Future of<br />Filipino Online Shopping
          </h1>
          <p className="mx-auto max-w-xl text-base leading-relaxed text-white/70">
            Threadobe was born out of a simple belief: everyone deserves access to quality products at honest prices, delivered right to their doorstep.
          </p>
        </div>
      </section>

      {/* Our Story */}
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-primary">How It Started</p>
              <h2 className="mb-5 text-2xl font-bold tracking-tight sm:text-3xl">A Passion Project Turned Purpose</h2>
              <div className="space-y-4 text-muted-foreground leading-relaxed">
                <p>
                  In 2024, the Annjere Store team started a small online shop driven by a dream: to give Filipino shoppers a trustworthy, curated destination for quality products.
                </p>
                <p>
                  What started as a side project quickly grew into a full-fledged platform. Today, Threadobe serves happy customers across the Philippines — offering carefully selected electronics, clothing, beauty products, and more.
                </p>
                <p>
                  Our mission remains the same: <strong className="text-foreground">bring joy and value to every home</strong>, one product at a time.
                </p>
              </div>
              <Link to="/shop" className={cn(buttonVariants({ size: 'lg' }), 'mt-6 gap-2')}>
                Shop Our Collection <ArrowRight className="size-4" />
              </Link>
            </div>
            {products.length > 0 ? (
              <div className="grid grid-cols-2 gap-4">
                {products.slice(0, 4).map((p, i) => (
                  <div
                    key={p.id}
                    className={cn(
                      'overflow-hidden rounded-2xl shadow-sm ring-1 ring-foreground/8',
                      i === 0 ? 'row-span-2' : '',
                    )}
                  >
                    <ProductImage
                      productId={p.id}
                      imageUrl={p.imageUrl}
                      alt={p.name}
                      className={cn('size-full object-cover', i === 0 ? 'aspect-[3/4]' : 'aspect-square')}
                      width={300}
                      height={300}
                    />
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border py-16 text-center">
                <div className="flex size-14 items-center justify-center rounded-2xl bg-muted">
                  <PackageSearch className="size-7 text-muted-foreground" />
                </div>
                <p className="max-w-xs text-sm text-muted-foreground">
                  Product images will appear here as soon as items are added to the store.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Stats — real-time */}
      <section className="bg-primary/8 py-12">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <div className="grid grid-cols-2 gap-6 text-center sm:grid-cols-4">
            {stats.map((s) => (
              <div key={s.label}>
                <p className="text-3xl font-bold text-primary sm:text-4xl">{s.value}</p>
                <p className="mt-1 text-sm text-muted-foreground">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mb-10 text-center">
            <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-primary">What Drives Us</p>
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">Our Core Values</h2>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map(({ icon: Icon, title, desc }) => (
              <Card key={title}>
                <CardContent className="pt-5">
                  <div className="mb-3 flex size-10 items-center justify-center rounded-xl bg-primary/10">
                    <Icon className="size-5 text-primary" />
                  </div>
                  <h3 className="mb-1.5 font-semibold">{title}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">{desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Meet the Team */}
      <section className="bg-muted/40 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mb-10 text-center">
            <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-primary">The People Behind Threadobe</p>
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">Meet the Team</h2>
          </div>
          <div className="grid gap-6 sm:grid-cols-3">
            {TEAM.map((member) => (
              <div key={member.name} className="flex flex-col items-center rounded-2xl bg-card p-6 text-center shadow-sm ring-1 ring-foreground/8">
                <img src={member.img} alt={member.name} className="mb-4 size-20 rounded-full object-cover ring-2 ring-primary/20" />
                <h3 className="font-semibold">{member.name}</h3>
                <p className="mb-2 text-xs font-medium text-primary">{member.role}</p>
                <p className="text-xs leading-relaxed text-muted-foreground">{member.bio}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16">
        <div className="mx-auto max-w-2xl px-4 text-center sm:px-6">
          <h2 className="mb-4 text-2xl font-bold">Ready to Start Shopping?</h2>
          <p className="mb-6 text-muted-foreground">Join our growing community of happy customers and discover products you'll love.</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link to="/shop" className={cn(buttonVariants({ size: 'lg' }), 'gap-2')}>Shop Now <ArrowRight className="size-4" /></Link>
            <Link to="/contact" className={cn(buttonVariants({ variant: 'outline', size: 'lg' }))}>Contact Us</Link>
          </div>
        </div>
      </section>
    </div>
  )
}
