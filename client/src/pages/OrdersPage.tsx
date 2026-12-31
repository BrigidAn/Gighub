import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router";
import { apiFetch } from "../api/client";
import type { Order } from "../api/types";
import { useAuth } from "../auth/AuthContext";
import ErrorAlert from "../components/ErrorAlert";
import ReviewForm from "../components/ReviewForm";
import { formatDate, formatPrice } from "../utils/format";
import { actionLabels, availableActions, type OrderAction } from "../utils/orderActions";

const confirmMessages: Partial<Record<OrderAction, string>> = {
  decline: "Decline this order?",
  cancel: "Cancel this order?",
};

function OrdersPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [reviewingId, setReviewingId] = useState<number | null>(null);

  const { data: orders, isLoading, error } = useQuery({
    queryKey: ["orders", "mine"],
    queryFn: () => apiFetch<Order[]>("/api/orders/mine"),
  });

  const changeStatus = useMutation({
    mutationFn: ({ orderId, action }: { orderId: number; action: OrderAction }) =>
      apiFetch<Order>(`/api/orders/${orderId}/${action}`, { method: "POST" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
    },
  });

  function handleAction(orderId: number, action: OrderAction) {
    const message = confirmMessages[action];
    if (message && !window.confirm(message)) return;
    changeStatus.mutate({ orderId, action });
  }

  if (!user) return null;

  const isFreelancer = user.role === "Freelancer";

  return (
    <main>
      <h1>My orders</h1>

      <ErrorAlert error={changeStatus.error} />

      {isLoading && <p>Loading...</p>}
      {error && <p role="alert">Something went wrong: {error.message}</p>}

      {orders && orders.length === 0 && (
        <p>
          {isFreelancer ? (
            "You haven't received any orders yet."
          ) : (
            <>
              You haven't placed any orders yet. <Link to="/">Browse services</Link>
            </>
          )}
        </p>
      )}

      {orders && orders.length > 0 && (
        <ul>
          {orders.map((order) => {
            const actions = availableActions(order.status, user.role);
            const canReview = !isFreelancer && order.status === "Completed" && !order.hasReview;

            return (
              <li key={order.id}>
                <h2>
                  <Link to={`/services/${order.serviceId}`}>{order.serviceTitle}</Link>
                </h2>
                <p>
                  {isFreelancer ? `Client: ${order.clientName}` : `Freelancer: ${order.freelancerName}`}
                </p>
                <p>
                  {formatPrice(order.agreedPrice)} · ordered {formatDate(order.createdAt)}
                </p>
                <p>
                  Status: <strong>{order.status}</strong>
                </p>

                {actions.map((action) => (
                  <button
                    key={action}
                    type="button"
                    onClick={() => handleAction(order.id, action)}
                    disabled={changeStatus.isPending}
                  >
                    {actionLabels[action]}
                  </button>
                ))}

                {canReview && reviewingId !== order.id && (
                  <button type="button" onClick={() => setReviewingId(order.id)}>
                    Leave a review
                  </button>
                )}

                {reviewingId === order.id && (
                  <ReviewForm order={order} onDone={() => setReviewingId(null)} />
                )}

                {!isFreelancer && order.hasReview && <p>You've reviewed this order.</p>}
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}

export default OrdersPage;