import { useState } from 'react'
import { Link, Navigate, useNavigate, useLocation } from 'react-router-dom'
import { ShoppingBag, Eye, EyeOff, LogIn } from 'lucide-react'
import { toast } from 'sonner'
import { useAuthStore } from '@/store/authStore'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

export function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: { pathname: string } } | null)?.from?.pathname ?? '/'
  const { login, currentUser } = useAuthStore()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({})
  const [apiError, setApiError] = useState('')
  const [loading, setLoading] = useState(false)

  // Already logged in — redirect away (admin goes to shop, not landing)
  if (currentUser) {
    const dest = currentUser.role === 'admin' ? '/shop' : '/'
    return <Navigate to={dest} replace />
  }

  const validate = (): boolean => {
    const errs: { email?: string; password?: string } = {}
    if (!email.trim()) errs.email = 'Email is required'
    else if (!isValidEmail(email)) errs.email = 'Enter a valid email address'
    if (!password) errs.password = 'Password is required'
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setApiError('')
    if (!validate()) return
    setLoading(true)
    const result = await login(email.trim(), password)
    setLoading(false)
    if (!result.success) {
      setApiError(result.error ?? 'Login failed. Please try again.')
      return
    }
    toast.success('Welcome back!', { description: 'You have signed in successfully.' })
    const user = useAuthStore.getState().currentUser
    const dest = user?.role === 'admin' && (from === '/' || !from) ? '/shop' : from
    navigate(dest, { replace: true })
  }

  return (
    <div className="relative min-h-screen bg-background flex items-center justify-center p-4">
      {/* Decorative blobs */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
        <div className="absolute -top-48 -right-32 size-[500px] rounded-full bg-primary/[0.06] blur-3xl" />
        <div className="absolute -bottom-48 -left-32 size-[500px] rounded-full bg-primary/[0.06] blur-3xl" />
      </div>

      <div className="relative w-full max-w-sm">
        {/* Brand */}
        <div className="mb-8 flex flex-col items-center gap-3">
          <div className="flex size-14 items-center justify-center rounded-2xl bg-primary shadow-lg shadow-primary/30">
            <ShoppingBag className="size-7 text-primary-foreground" />
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold tracking-tight">Threadobe</p>
            <p className="text-sm text-muted-foreground">Your store, your way</p>
          </div>
        </div>

        <Card className="shadow-xl border-border/60">
          <CardHeader className="pb-4">
            <CardTitle className="text-xl">Welcome back</CardTitle>
            <CardDescription>Sign in to your account to continue</CardDescription>
          </CardHeader>

          <form onSubmit={handleSubmit} noValidate>
            <CardContent className="space-y-4">
              {/* API error */}
              {apiError && (
                <div className="rounded-lg bg-destructive/10 border border-destructive/20 px-3 py-2.5">
                  <p className="text-sm text-destructive">{apiError}</p>
                </div>
              )}

              {/* Email */}
              <div className="space-y-1.5">
                <Label htmlFor="login-email">Email address</Label>
                <Input
                  id="login-email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value)
                    if (errors.email) setErrors((p) => ({ ...p, email: undefined }))
                    setApiError('')
                  }}
                  aria-invalid={!!errors.email}
                  autoComplete="email"
                />
                {errors.email && (
                  <p className="text-xs text-destructive">{errors.email}</p>
                )}
              </div>

              {/* Password */}
              <div className="space-y-1.5">
                <Label htmlFor="login-password">Password</Label>
                <div className="relative">
                  <Input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value)
                      if (errors.password)
                        setErrors((p) => ({ ...p, password: undefined }))
                      setApiError('')
                    }}
                    aria-invalid={!!errors.password}
                    className="pr-10"
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? (
                      <EyeOff className="size-4" />
                    ) : (
                      <Eye className="size-4" />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-xs text-destructive">{errors.password}</p>
                )}
              </div>

              <Button type="submit" className="w-full gap-2" disabled={loading}>
                {loading ? (
                  <>
                    <span className="size-4 rounded-full border-2 border-current border-t-transparent animate-spin" />
                    Signing in…
                  </>
                ) : (
                  <>
                    <LogIn className="size-4" />
                    Sign in
                  </>
                )}
              </Button>
            </CardContent>

            <CardFooter className="flex-col gap-4 pt-0">
              <p className="text-sm text-muted-foreground text-center">
                Don't have an account?{' '}
                <Link
                  to="/register"
                  className="font-medium text-primary hover:underline"
                >
                  Create one
                </Link>
              </p>

              <Separator />

              {/* Admin hint */}
              <div className="w-full rounded-lg border border-dashed border-border px-3 py-3 text-center bg-muted/40">
                <p className="text-xs font-medium text-muted-foreground mb-1.5">
                  Admin demo credentials
                </p>
                <code className="text-xs text-foreground">admin@annjere.com</code>
                <span className="mx-1.5 text-muted-foreground text-xs">/</span>
                <code className="text-xs text-foreground">Admin@123</code>
              </div>
            </CardFooter>
          </form>
        </Card>
      </div>
    </div>
  )
}
