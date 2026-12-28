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

export type Role = "Freelancer" | "Client";

export type AuthResponse = {
  token: string;
  userId: string;
  displayName: string;
  role: Role;
};

export type CurrentUser = {
  id: string;
  displayName: string;
  role: Role;
};

export type Review = {
  id: string;
  rating: Number;
  comment: string;
  clientName: string;
  createdAt: string;
}