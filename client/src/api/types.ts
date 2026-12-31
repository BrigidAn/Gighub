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
};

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
};

export type Category = {
  id: number;
  name: string;
};

export type CleanSuggestion = {
  title: string;
  description: string;
  categoryId: number | null;
  priceFrom: number | null;
  priceTo: number | null;
};

export type ServiceFormValues = {
  title: string;
  description: string;
  categoryId: string;
  priceFrom: string;
  priceTo: string;
};

export type OrderStatus = "Pending" | "Accepted" | "Declined" | "Completed" | "Cancelled";

export type Order = {
  id: number;
  serviceId: number;
  serviceTitle: string;
  clientId: string;
  clientName: string;
  freelancerId: string;
  freelancerName: string;
  status: OrderStatus;
  agreedPrice: number;
  createdAt: string;
  hasReview: boolean;
};