export type Service = {
  id: number
  title: string
  description: string
  priceFrom: number
  priceTo: number
  categoryId: number
  categoryName: string
  freelancerId: string
  freelancerName: string
  createdAt: string
  averageRating: number | null
  reviewCount: number
}