import type { ServiceFormValues } from "../api/types";

export const emptyServiceForm: ServiceFormValues = {
  title: "",
  description: "",
  categoryId: "",
  priceFrom: "",
  priceTo: "",
};

export function toServiceRequest(values: ServiceFormValues) {
  return {
    title: values.title.trim(),
    description: values.description.trim(),
    categoryId: Number(values.categoryId),
    priceFrom: Number(values.priceFrom),
    priceTo: Number(values.priceTo),
  };
}