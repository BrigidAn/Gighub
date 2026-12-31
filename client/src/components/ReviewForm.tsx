import { isValidElement, useState, type FormEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "../api/client";
import type { Order, Review } from "../api/types";
import ErrorAlert from "./ErrorAlert";

type ReviewFormProps = {
  order: Order;
  onDone: () => void;
};

function ReviewForm({ order, onDone }: ReviewFormProps) {
  const queryClient = useQueryClient();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  const review = useMutation({
    mutationFn: () =>
      apiFetch<Review>(`/api/orders/${order.id}/review`, {
        method: "POST",
        body: JSON.stringify({ rating, comment }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({ queryKey: ["services"] });
      queryClient.invalidateQueries({ queryKey: ["service", order.serviceId] });
      onDone();
    },
  });

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    review.mutate();
  }

  return (
    <form className="form" onSubmit={handleSubmit}>
      <fieldset>
        <legend>Rating</legend>
        {[1, 2, 3, 4, 5].map((n) => (
          <label key={n}>
            <input
              type="radio"
              name="rating"
              value={n}
              checked={rating === n}
              onChange={() => setRating(n)}
            />
            <span aria-label={`${n} ${n === 1 ? "star" : "stars"}`}>
              {"★".repeat(n)}
            </span>
          </label>
        ))}
      </fieldset>

      <div className="field">
        <label htmlFor={`comment-${order.id}`}>Comment (optional)</label>
        <textarea
          id={`comment-${order.id}`}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          maxLength={1000}
          rows={3}
          placeholder="How was working with this freelancer?"
        />
      </div>

      <ErrorAlert error={review.error} />

      <button type="submit" className="btn" disabled={review.isPending}>
        {review.isPending ? "Submitting..." : "Submit review"}
      </button>
      <button type="button" className="btn btn-secondary" onClick={onDone}>
        Cancel
      </button>
    </form>
  );
}

export default ReviewForm;
