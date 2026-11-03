export type Category = {
  id: string
  name: string
  image_url: string | null
  created_at: string
  updated_at: string
}

export type CategoryWithCount = Category & { products: { count: number }[] }

export type CategoryOption = { id: string; name: string }

export type Product = {
  id: string
  name: string
  brand: string | null
  description: string | null
  image_url: string
  selling_price: number
  purchase_price: number | null
  category_id: string
  created_at: string
  updated_at: string
  categories?: { name: string } | null
}
