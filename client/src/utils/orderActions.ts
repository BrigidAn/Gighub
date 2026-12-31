import type { OrderStatus, Role } from "../api/types";

export type OrderAction = "accept" | "decline" | "complete" | "cancel";

export const actionLabels: Record<OrderAction, string> = {
  accept: "Accept",
  decline: "Decline",
  complete: "Mark as completed",
  cancel: "Cancel order",
};

export function availableActions(
  status: OrderStatus,
  role: Role,
): OrderAction[] {
  if (role === "Freelancer") {
    if (status === "Pending") return ["accept", "decline"];
    if (status === "Accepted") return ["complete"];
  }

  if (role === "Client" && status === "Pending") {
    return ["cancel"];
  }

  return [];
}
