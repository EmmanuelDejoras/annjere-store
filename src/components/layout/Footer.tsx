import { Link } from 'react-router-dom'
import { ShoppingBag, Phone, Mail, Instagram } from 'lucide-react'
import { Separator } from '@/components/ui/separator'

export function Footer() {
  return (
    <footer className="border-t bg-[oklch(0.20_0.04_60)] text-white/70">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="lg:col-span-1">
            <Link to="/" className="mb-4 flex items-center gap-2.5">
              <div className="flex size-8 items-center justify-center rounded-lg bg-primary">
                <ShoppingBag className="size-4 text-primary-foreground" />
              </div>
              <span className="text-base font-semibold text-white">Threadobe</span>
            </Link>
            <p className="mb-4 text-sm leading-relaxed text-white/50">
              Your trusted online store for quality products. Discover the best in electronics,
              fashion, beauty, and more — delivered to your door.
            </p>
            <div className="flex gap-3">
              <a
                href="https://www.instagram.com/threadobe_official?igsh=djZzeTU0M3Zwcjhm"
                target="_blank"
                rel="noopener noreferrer"
                className="flex size-8 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-primary"
                aria-label="Instagram"
              >
                <Instagram className="size-3.5" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="mb-4 text-xs font-semibold uppercase tracking-widest text-white/40">
              Quick Links
            </h4>
            <ul className="space-y-2.5">
              {[
                { to: '/', label: 'Home' },
                { to: '/shop', label: 'Shop' },
                { to: '/about', label: 'About Us' },
                { to: '/orders', label: 'My Orders' },
              ].map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="text-sm transition-colors hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h4 className="mb-4 text-xs font-semibold uppercase tracking-widest text-white/40">
              Categories
            </h4>
            <ul className="space-y-2.5">
              {['Electronics', 'Clothing', 'Beauty', 'Home & Living', 'Sports', 'Books'].map(
                (cat) => (
                  <li key={cat}>
                    <Link
                      to={`/shop?cat=${encodeURIComponent(cat)}`}
                      className="text-sm transition-colors hover:text-white"
                    >
                      {cat}
                    </Link>
                  </li>
                ),
              )}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="mb-4 text-xs font-semibold uppercase tracking-widest text-white/40">
              Contact Us
            </h4>
            <ul className="space-y-3">
              <li className="flex items-center gap-2.5 text-sm">
                <Phone className="size-4 shrink-0 text-primary" />
                <a href="tel:+639502399138" className="hover:text-white">
                  0950 239 9138
                </a>
              </li>
              <li className="flex items-center gap-2.5 text-sm">
                <Mail className="size-4 shrink-0 text-primary" />
                <a href="mailto:threadobeofficial@gmail.com" className="hover:text-white truncate">
                  threadobeofficial@gmail.com
                </a>
              </li>
              <li className="flex items-center gap-2.5 text-sm">
                <Instagram className="size-4 shrink-0 text-primary" />
                <a
                  href="https://www.instagram.com/threadobe_official?igsh=djZzeTU0M3Zwcjhm"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white"
                >
                  @threadobe_official
                </a>
              </li>
            </ul>
          </div>
        </div>

        <Separator className="my-8 bg-white/10" />

        <div className="flex flex-col items-center justify-between gap-4 text-xs text-white/40 sm:flex-row">
          <p>© {new Date().getFullYear()} Threadobe / Annjere Store. All rights reserved.</p>
          <div className="flex gap-4">
            <a href="#" className="hover:text-white">Privacy Policy</a>
            <a href="#" className="hover:text-white">Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  )
}
