export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled'

export type OrderItem = {
  productId: string
  productName: string
  price: number
  quantity: number
  imageUrl: string
}

export type ShippingAddress = {
  fullName: string
  address: string
  city: string
  zipCode: string
  phone: string
}

export type Order = {
  id: string
  userId: string
  userName: string
  userEmail: string
  items: OrderItem[]
  status: OrderStatus
  total: number
  shippingAddress: ShippingAddress
  createdAt: number
  updatedAt: number
}

export const ORDER_STATUSES: { value: OrderStatus; label: string }[] = [
  { value: 'pending', label: 'Pending' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'processing', label: 'Processing' },
  { value: 'shipped', label: 'Shipped' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
]
