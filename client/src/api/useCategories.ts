import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "./client";
import type { Category } from "./types";

export function useCategories() {
  return useQuery({
    queryKey: ["categories"],
    queryFn: () => apiFetch<Category[]>("/api/categories"),
    staleTime: Infinity,
  });
}