export type Product = {
  id: string
  name: string
  price: number
  imageUrl: string
  description: string
  category: string
  createdAt: number
  stock: number
}

export const CATEGORIES = [
  'Electronics',
  'Clothing',
  'Food & Beverage',
  'Home & Living',
  'Beauty',
  'Books',
  'Sports',
  'Toys',
  'Other',
] as const

export type Category = (typeof CATEGORIES)[number]

export const SORT_OPTIONS = [
  { label: 'Newest First', value: 'newest' },
  { label: 'Oldest First', value: 'oldest' },
  { label: 'Price: Low to High', value: 'price-asc' },
  { label: 'Price: High to Low', value: 'price-desc' },
  { label: 'Name: A → Z', value: 'name-asc' },
  { label: 'Name: Z → A', value: 'name-desc' },
] as const

export type SortOption = (typeof SORT_OPTIONS)[number]['value']
