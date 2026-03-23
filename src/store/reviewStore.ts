import { create } from 'zustand'
import { toast } from 'sonner'
import { supabase } from '@/lib/supabase'
import type { Review } from '@/types/review'

interface DbReview {
  id: string
  product_id: string
  user_id: string
  user_name: string
  rating: number
  comment: string
  created_at: string
}

function toReview(row: DbReview): Review {
  return {
    id: row.id,
    productId: row.product_id,
    userId: row.user_id,
    userName: row.user_name,
    rating: row.rating,
    comment: row.comment,
    createdAt: new Date(row.created_at).getTime(),
  }
}

interface ReviewStore {
  reviews: Review[]
  fetchReviews: () => Promise<void>
  addReview: (data: Omit<Review, 'id' | 'createdAt'>) => void
  getProductReviews: (productId: string) => Review[]
  getUserReviewForProduct: (userId: string, productId: string) => Review | undefined
}

export const useReviewStore = create<ReviewStore>()((set, get) => ({
  reviews: [],

  fetchReviews: async () => {
    const { data, error } = await supabase
      .from('reviews')
      .select('*')
      .order('created_at', { ascending: false })
    if (error) return
    set({ reviews: (data as DbReview[]).map(toReview) })
  },

  addReview: (data) => {
    const id = crypto.randomUUID()
    const createdAt = Date.now()
    const newReview: Review = { ...data, id, createdAt }
    set((s) => ({ reviews: [newReview, ...s.reviews] }))

    void supabase
      .from('reviews')
      .insert({
        id,
        product_id: data.productId,
        user_id: data.userId,
        user_name: data.userName,
        rating: data.rating,
        comment: data.comment,
      })
      .then(({ error: err }) => {
        if (err) {
          set((s) => ({ reviews: s.reviews.filter((r) => r.id !== id) }))
          toast.error('Failed to submit review.')
        }
      })
  },

  getProductReviews: (productId) =>
    get().reviews.filter((r) => r.productId === productId),

  getUserReviewForProduct: (userId, productId) =>
    get().reviews.find((r) => r.userId === userId && r.productId === productId),
}))
