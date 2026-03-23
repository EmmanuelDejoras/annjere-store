import { useState, useRef, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import logoImg from '@/assets/image.png.jpeg'
import {
  ShoppingCart,
  Search,
  Menu,
  X,
  LogOut,
  Package,
  Shield,
  ChevronDown,
  LayoutDashboard,
  Truck,
  Warehouse,
  ClipboardList,
  Plus,
} from 'lucide-react'
import { useAuthStore } from '@/store/authStore'
import { useCartStore } from '@/store/cartStore'
import { Badge } from '@/components/ui/badge'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'

function NavLink({
  to,
  children,
  onClick,
}: {
  to: string
  children: React.ReactNode
  onClick?: () => void
}) {
  const location = useLocation()
  const isActive =
    location.pathname === to || (to !== '/' && location.pathname.startsWith(to))
  return (
    <Link
      to={to}
      onClick={onClick}
      className={cn(
        'px-3 py-1.5 rounded-md text-sm font-medium transition-colors',
        isActive
          ? 'bg-white/10 text-white'
          : 'text-white/70 hover:text-white hover:bg-white/10',
      )}
    >
      {children}
    </Link>
  )
}

export function Navbar() {
  const navigate = useNavigate()
  const { currentUser, logout } = useAuthStore()
  const cartCount = useCartStore((s) =>
    s.items.reduce((sum, i) => sum + i.quantity, 0),
  )
  const isAdmin = currentUser?.role === 'admin'

  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [mobileOpen, setMobileOpen] = useState(false)
  const searchInputRef = useRef<HTMLInputElement>(null)

  const location = useLocation()
  useEffect(() => setMobileOpen(false), [location.pathname])
  useEffect(() => {
    if (searchOpen) searchInputRef.current?.focus()
  }, [searchOpen])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      navigate(`/shop?q=${encodeURIComponent(searchQuery.trim())}`)
      setSearchOpen(false)
      setSearchQuery('')
    }
  }

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  const userInitial = currentUser?.name?.charAt(0)?.toUpperCase() ?? '?'

  return (
    <nav className="fixed top-0 left-0 right-0 z-[100] border-b border-white/10 bg-[oklch(0.20_0.04_60)] shadow-lg">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex h-16 items-center justify-between gap-4">

          {/* ── Logo ── */}
          <Link to={isAdmin ? "/shop" : "/"} className="flex shrink-0 items-center">
            <img src={logoImg} alt="Annjere Store logo" className="h-10 w-auto object-contain" />
          </Link>

          {/* ── Desktop nav links ── */}
          <div className="hidden items-center gap-1 md:flex">
            {isAdmin ? (
              /* ─── Admin nav links ─── */
              <>
                <NavLink to="/shop">Shop</NavLink>
                {/* Admin dropdown */}
                <DropdownMenu>
                  <DropdownMenuTrigger
                    className={cn(
                      'inline-flex h-8 cursor-pointer items-center gap-1 rounded-md px-3 text-sm font-medium transition-colors focus-visible:outline-none',
                      location.pathname.startsWith('/admin')
                        ? 'bg-white/10 text-white'
                        : 'text-white/70 hover:bg-white/10 hover:text-white',
                    )}
                  >
                    <LayoutDashboard className="size-3.5" />
                    Admin
                    <ChevronDown className="size-3.5 opacity-70" />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" className="z-[101] w-48">
                    <DropdownMenuItem
                      onClick={() =>
                        navigate('/shop', { state: { openAddProduct: true } })
                      }
                    >
                      <Plus className="mr-2 size-4" />
                      Add Product
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => navigate('/admin/inventory')}>
                      <Warehouse className="mr-2 size-4" />
                      Inventory
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => navigate('/admin/suppliers')}>
                      <Truck className="mr-2 size-4" />
                      Suppliers
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => navigate('/admin/orders')}>
                      <ClipboardList className="mr-2 size-4" />
                      All Orders
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : (
              /* ─── Customer nav links ─── */
              <>
                <NavLink to="/shop">Shop</NavLink>
                <NavLink to="/about">About</NavLink>
              </>
            )}
          </div>

          {/* ── Right actions ── */}
          <div className="flex items-center gap-1.5">
            {isAdmin ? (
              /* ─── Admin right actions ─── */
              <>
                {/* Add Product button */}
                <button
                  onClick={() =>
                    navigate('/shop', { state: { openAddProduct: true } })
                  }
                  className="hidden h-8 items-center gap-1.5 rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 md:inline-flex"
                >
                  <Plus className="size-3.5" />
                  Add Product
                </button>
              </>
            ) : (
              /* ─── Customer right actions ─── */
              <>
                {/* Search */}
                {searchOpen ? (
                  <form onSubmit={handleSearch} className="flex items-center gap-1">
                    <input
                      ref={searchInputRef}
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search products…"
                      className="h-8 w-40 rounded-md border border-white/20 bg-white/10 px-2.5 text-sm text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-primary/50 sm:w-52"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setSearchOpen(false)
                        setSearchQuery('')
                      }}
                      className="p-1.5 text-white/60 hover:text-white"
                      aria-label="Close search"
                    >
                      <X className="size-4" />
                    </button>
                  </form>
                ) : (
                  <button
                    onClick={() => setSearchOpen(true)}
                    className="hidden p-1.5 text-white/70 hover:text-white md:block"
                    aria-label="Search"
                  >
                    <Search className="size-4.5" />
                  </button>
                )}

                {/* Cart */}
                <Link
                  to="/cart"
                  aria-label={`Cart (${cartCount} items)`}
                  className="relative flex h-8 w-8 items-center justify-center rounded-lg bg-cart text-cart-foreground transition-opacity hover:opacity-90"
                >
                  <ShoppingCart className="size-4" />
                  {cartCount > 0 && (
                    <span className="absolute -right-1 -top-1 flex size-4 items-center justify-center rounded-full bg-destructive text-[10px] font-bold leading-none text-white">
                      {cartCount > 9 ? '9+' : cartCount}
                    </span>
                  )}
                </Link>
              </>
            )}

            {/* ── User menu / Sign In (both roles) ── */}
            {currentUser ? (
              <DropdownMenu>
                <DropdownMenuTrigger className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md px-2 text-sm text-white/80 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none">
                  <div className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-[11px] font-semibold text-primary-foreground">
                    {userInitial}
                  </div>
                  <span className="hidden max-w-24 truncate sm:block">
                    {currentUser.name}
                  </span>
                  <ChevronDown className="size-3.5 opacity-60" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="z-[101] w-52">
                  <div className="px-2 py-2.5">
                    <p className="truncate text-sm font-medium">{currentUser.name}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {currentUser.email}
                    </p>
                    {isAdmin && (
                      <Badge variant="secondary" className="mt-1.5 gap-1 text-xs">
                        <Shield className="size-2.5" />
                        Administrator
                      </Badge>
                    )}
                  </div>
                  <DropdownMenuSeparator />
                  {/* My Orders — customers only */}
                  {!isAdmin && (
                    <>
                      <DropdownMenuItem onClick={() => navigate('/orders')}>
                        <Package className="mr-2 size-4" />
                        My Orders
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                    </>
                  )}
                  <DropdownMenuItem
                    className="cursor-pointer text-destructive focus:text-destructive"
                    onClick={handleLogout}
                  >
                    <LogOut className="mr-2 size-4" />
                    Sign out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Link
                to="/login"
                className="hidden rounded-md border border-white/25 px-3 py-1.5 text-sm font-medium text-white/80 transition-colors hover:border-white/50 hover:text-white sm:inline-flex"
              >
                Sign In
              </Link>
            )}

            {/* Mobile hamburger */}
            <button
              className="ml-1 p-1.5 text-white/70 hover:text-white md:hidden"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>

        {/* ── Mobile menu ── */}
        {mobileOpen && (
          <div className="border-t border-white/10 pb-4 pt-2 md:hidden">
            <div className="flex flex-col gap-0.5">
              {isAdmin ? (
                /* ─── Admin mobile menu ─── */
                <>
                  <NavLink to="/shop" onClick={() => setMobileOpen(false)}>
                    Shop
                  </NavLink>
                  <div className="my-1 border-t border-white/10" />
                  <p className="px-3 py-1 text-xs font-semibold uppercase tracking-wider text-white/40">
                    Admin Panel
                  </p>
                  <button
                    onClick={() => {
                      setMobileOpen(false)
                      navigate('/shop', { state: { openAddProduct: true } })
                    }}
                    className="flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium text-white/70 transition-colors hover:bg-white/10 hover:text-white"
                  >
                    <Plus className="size-3.5" />
                    Add Product
                  </button>
                  <NavLink to="/admin/inventory" onClick={() => setMobileOpen(false)}>
                    Inventory
                  </NavLink>
                  <NavLink to="/admin/suppliers" onClick={() => setMobileOpen(false)}>
                    Suppliers
                  </NavLink>
                  <NavLink to="/admin/orders" onClick={() => setMobileOpen(false)}>
                    All Orders
                  </NavLink>
                </>
              ) : (
                /* ─── Customer mobile menu ─── */
                <>
                  {/* Mobile search */}
                  <form onSubmit={handleSearch} className="mb-2 flex gap-2 px-1">
                    <input
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search products…"
                      className="h-8 flex-1 rounded-md border border-white/20 bg-white/10 px-2.5 text-sm text-white placeholder:text-white/40 focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="flex h-8 items-center justify-center rounded-md bg-primary px-3 text-primary-foreground"
                    >
                      <Search className="size-3.5" />
                    </button>
                  </form>
                  <NavLink to="/shop" onClick={() => setMobileOpen(false)}>
                    Shop
                  </NavLink>
                  <NavLink to="/about" onClick={() => setMobileOpen(false)}>
                    About
                  </NavLink>
                  {currentUser && (
                    <NavLink to="/orders" onClick={() => setMobileOpen(false)}>
                      My Orders
                    </NavLink>
                  )}
                  {!currentUser && (
                    <NavLink to="/login" onClick={() => setMobileOpen(false)}>
                      Sign In
                    </NavLink>
                  )}
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  )
}
