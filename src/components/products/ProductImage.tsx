import { useState, useEffect } from 'react'
import { ImageOff } from 'lucide-react'

const PICSUM = (id: string, w: number, h: number) =>
  `https://picsum.photos/seed/${id}/${w}/${h}`

function getProxyUrl(url: string) {
  return `https://wsrv.nl/?url=${encodeURIComponent(url)}`
}

interface ProductImageProps {
  productId: string
  imageUrl?: string
  alt: string
  className?: string
  width?: number
  height?: number
}

/**
 * Displays a product image with automatic fallbacks:
 * - If imageUrl is provided:
 *   1. Try direct URL
 *   2. On failure, try via image proxy (wsrv.nl)
 *   3. On proxy failure, show "image unavailable" placeholder
 * - If no imageUrl, show a consistent picsum placeholder
 */
export function ProductImage({
  productId,
  imageUrl,
  alt,
  className = '',
  width = 400,
  height = 300,
}: ProductImageProps) {
  const hasUrl = Boolean(imageUrl?.trim())

  const [src, setSrc] = useState<string | null>(null)
  const [failed, setFailed] = useState(false)

  const initialSrc = hasUrl ? imageUrl!.trim() : PICSUM(productId, width, height)

  // Reset whenever the URL changes so the new URL is always tried first
  useEffect(() => {
    setSrc(null)
    setFailed(false)
  }, [imageUrl])

  const handleError = () => {
    const proxyUrl = hasUrl ? getProxyUrl(imageUrl!.trim()) : null
    const picsumUrl = PICSUM(productId, width, height)

    if (proxyUrl && src !== proxyUrl) {
      // Try proxy as second attempt
      setSrc(proxyUrl)
    } else if (hasUrl) {
      // Both direct and proxy failed — show "unavailable" instead of a misleading placeholder
      setFailed(true)
    } else if (src !== picsumUrl) {
      setSrc(picsumUrl)
    }
  }

  const displaySrc = src ?? initialSrc

  if (failed) {
    return (
      <div className={`flex flex-col items-center justify-center gap-1.5 bg-muted text-muted-foreground ${className}`}>
        <ImageOff className="size-8 opacity-40" />
        <span className="text-[11px] font-medium opacity-60">Image unavailable</span>
      </div>
    )
  }

  return (
    <img
      key={displaySrc}
      src={displaySrc}
      alt={alt}
      referrerPolicy="no-referrer"
      className={className}
      onError={handleError}
    />
  )
}
