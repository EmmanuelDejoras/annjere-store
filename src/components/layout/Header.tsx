import { Plus, LogOut, ChevronDown, Shield } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import logoImg from '@/assets/image.png.jpeg'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Badge } from '@/components/ui/badge'
import { useAuthStore } from '@/store/authStore'

interface HeaderProps {
  onAddProduct: () => void
}

export function Header({ onAddProduct }: HeaderProps) {
  const navigate = useNavigate()
  const { currentUser, logout } = useAuthStore()
  const isAdmin = currentUser?.role === 'admin'

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  const userInitial = currentUser?.name?.charAt(0)?.toUpperCase() ?? '?'

  return (
    <header className="fixed top-0 right-0 left-0 z-40 border-b border-white/10 bg-[oklch(0.20_0.04_60)] shadow-lg">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        {/* Brand */}
        <div className="flex items-center gap-2.5">
          <img src={logoImg} alt="Annjere Store logo" className="h-10 w-auto object-contain" />
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          {/* Admin-only: Add Product */}
          {isAdmin && (
            <Button
              onClick={onAddProduct}
              size="default"
              className="gap-1.5 bg-primary text-primary-foreground hover:bg-primary/90"
            >
              <Plus className="size-4" />
              <span className="hidden sm:inline">Add Product</span>
              <span className="sm:hidden">Add</span>
            </Button>
          )}

          {/* User dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md px-2 text-sm text-white/80 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none">
              <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                {userInitial}
              </div>
              <span className="hidden max-w-28 truncate text-sm sm:block">
                {currentUser?.name}
              </span>
              <ChevronDown className="size-3.5 opacity-60" />
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end" className="w-56">
              {/* User info */}
              <div className="px-2 py-2.5">
                <p className="truncate text-sm font-medium">{currentUser?.name}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {currentUser?.email}
                </p>
                {isAdmin && (
                  <Badge variant="secondary" className="mt-1.5 gap-1 text-xs">
                    <Shield className="size-2.5" />
                    Administrator
                  </Badge>
                )}
              </div>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="cursor-pointer text-destructive focus:text-destructive"
                onClick={handleLogout}
              >
                <LogOut className="mr-2 size-4" />
                Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  )
}
