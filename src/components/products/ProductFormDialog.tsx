import { useEffect, useState } from 'react'
import { ImageOff } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { CATEGORIES } from '@/types/product'
import type { Product } from '@/types/product'

interface ProductFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  product?: Product | null
  onSubmit: (data: Omit<Product, 'id' | 'createdAt'>) => void
}

interface FormErrors {
  name?: string
  price?: string
}

const PROXY_URL = (u: string) => `https://wsrv.nl/?url=${encodeURIComponent(u)}`

function ImagePreview({ url }: { url: string }) {
  const [src, setSrc] = useState(url)
  const [loaded, setLoaded] = useState(false)
  const [error, setError] = useState(false)
  useEffect(() => {
    setSrc(url)
    setLoaded(false)
    setError(false)
  }, [url])
  const handleError = () => {
    if (src === url) {
      setSrc(PROXY_URL(url))
      setError(false)
    } else {
      setError(true)
    }
  }
  return (
    <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-muted">
      {error ? (
        <ImageOff className="size-6 text-muted-foreground" aria-label="Image could not be loaded" />
      ) : (
        <img
          key={src}
          src={src}
          alt="Preview"
          referrerPolicy="no-referrer"
          className={`size-full object-cover ${loaded ? '' : 'opacity-0'}`}
          onError={handleError}
          onLoad={() => setLoaded(true)}
        />
      )}
    </div>
  )
}

const EMPTY_FORM = {
  name: '',
  price: '',
  stock: '',
  imageUrl: '',
  description: '',
  category: '',
}

export function ProductFormDialog({
  open,
  onOpenChange,
  product,
  onSubmit,
}: ProductFormDialogProps) {
  const isEditing = Boolean(product)

  const [form, setForm] = useState(EMPTY_FORM)
  const [errors, setErrors] = useState<FormErrors>({})

  // Populate form when dialog opens
  useEffect(() => {
    if (open) {
    if (product) {
        setForm({
          name: product.name,
          price: String(product.price),
          stock: String(product.stock ?? 0),
          imageUrl: product.imageUrl || '',
          description: product.description || '',
          category: product.category || '',
        })
      } else {
        setForm(EMPTY_FORM)
      }
      setErrors({})
    }
  }, [open, product])

  const validate = (): boolean => {
    const newErrors: FormErrors = {}
    if (!form.name.trim()) {
      newErrors.name = 'Product name is required'
    }
    const priceNum = parseFloat(form.price)
    if (!form.price.trim()) {
      newErrors.price = 'Price is required'
    } else if (isNaN(priceNum) || priceNum < 0) {
      newErrors.price = 'Enter a valid positive price'
    }
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return
    onSubmit({
      name: form.name.trim(),
      price: parseFloat(parseFloat(form.price).toFixed(2)),
      stock: Math.max(0, parseInt(form.stock) || 0),
      imageUrl: form.imageUrl.trim(),
      description: form.description.trim(),
      category: form.category,
    })
  }

  const set = (field: keyof typeof EMPTY_FORM) => (value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    if (errors[field as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }))
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? 'Edit Product' : 'Add New Product'}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} id="product-form" className="space-y-4">
          {/* Name */}
          <div className="space-y-1.5">
            <Label htmlFor="product-name">
              Name <span className="text-destructive">*</span>
            </Label>
            <Input
              id="product-name"
              placeholder="e.g. Premium Leather Wallet"
              value={form.name}
              onChange={(e) => set('name')(e.target.value)}
              aria-invalid={!!errors.name}
            />
            {errors.name && (
              <p className="text-xs text-destructive">{errors.name}</p>
            )}
          </div>

          {/* Price */}
          <div className="space-y-1.5">
            <Label htmlFor="product-price">
              Price (₱) <span className="text-destructive">*</span>
            </Label>
            <Input
              id="product-price"
              type="number"
              min="0"
              step="0.01"
              placeholder="e.g. 29.99"
              value={form.price}
              onChange={(e) => set('price')(e.target.value)}
              aria-invalid={!!errors.price}
            />
            {errors.price && (
              <p className="text-xs text-destructive">{errors.price}</p>
            )}
          </div>

          {/* Price + Stock in 2 cols */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="product-stock">Stock Quantity</Label>
              <Input
                id="product-stock"
                type="number"
                min="0"
                step="1"
                placeholder="e.g. 50"
                value={form.stock}
                onChange={(e) => set('stock')(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="product-category-inline">Category</Label>
              <Select value={form.category} onValueChange={(v) => set('category')(v ?? '')}>
                <SelectTrigger id="product-category-inline" className="w-full">
                  <SelectValue placeholder="Select…" />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Image URL + Preview */}
          <div className="space-y-1.5">
            <Label htmlFor="product-image">Image URL</Label>
            <div className="flex gap-4">
              <Input
                id="product-image"
                placeholder="https://example.com/image.jpg"
                value={form.imageUrl}
                onChange={(e) => set('imageUrl')(e.target.value)}
                className="flex-1"
              />
              {form.imageUrl.trim() && (
                <ImagePreview url={form.imageUrl.trim()} />
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              Right-click the image → <span className="font-medium text-foreground">Copy image address</span> (not "Copy link address").
              Works best with <span className="font-medium text-foreground">imgur.com</span> or <span className="font-medium text-foreground">imgbb.com</span>.
              Sites like Nike or Amazon block external image loading.
            </p>
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <Label htmlFor="product-description">Description</Label>
            <Textarea
              id="product-description"
              placeholder="Describe your product…"
              rows={3}
              value={form.description}
              onChange={(e) => set('description')(e.target.value)}
              className="resize-none"
            />
          </div>
        </form>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button type="submit" form="product-form">
            {isEditing ? 'Save Changes' : 'Add Product'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
