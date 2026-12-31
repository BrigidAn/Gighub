import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate, useParams } from "react-router";
import { ApiError, apiFetch } from "../api/client";
import { type Order, type Review, type Service } from "../api/types";
import { useAuth } from "../auth/AuthContext";
import { formatDate, formatPriceRange, pluralize } from "../utils/format";
import ErrorAlert from "../components/ErrorAlert";
import { useState, type FormEvent } from "react";
import styles from "../pages/ServiceDetailPage.module.css";

function ServiceDetailPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const serviceId = Number(id);
  const isValidId = Number.isInteger(serviceId) && serviceId > 0;
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const serviceQuery = useQuery({
    queryKey: ["service", serviceId],
    queryFn: () => apiFetch<Service>(`/api/services/${serviceId}`),
    enabled: isValidId,
  });

  const reviewsQuery = useQuery({
    queryKey: ["service", serviceId, "reviews"],
    queryFn: () => apiFetch<Review[]>(`/api/services/${serviceId}/reviews`),
    enabled: isValidId,
  });

  const deleteMutation = useMutation({
    mutationFn: () =>
      apiFetch<void>(`/api/services/${serviceId}`, { method: "DELETE" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["services"] });
      navigate("/");
    },
  });

  const notFound =
    !isValidId ||
    (serviceQuery.error instanceof ApiError &&
      serviceQuery.error.status === 404);

  if (notFound) {
    return (
      <main className="container page">
        <h1>Service not found</h1>
        <Link to="/">Back to services</Link>
      </main>
    );
  }

  if (serviceQuery.isLoading) return <p>Loading...</p>;
  if (serviceQuery.error)
    return (
      <p role="alert">Something went wrong: {serviceQuery.error.message}</p>
    );

  const service = serviceQuery.data;
  if (!service) return null;

  const reviews = reviewsQuery.data ?? [];

  const isOwner = user?.id === service.freelancerId;

  function handleDelete() {
    if (window.confirm("Deleting this listing? This can not be undone.")) {
      deleteMutation.mutate();
    }
  }

  return (
    <main className="container page">
      <Link to="/">← Back to services</Link>
      <div className={styles.layout}>
        <article className="stack">
          <h1>{service.title}</h1>
          <p className="muted">
            {service.categoryName} · by {service.freelancerName}
          </p>
          <p className={styles.description}>{service.description}</p>

          <section className={`stack ${styles.reviews}`}>
            <h2>Reviews</h2>
            {service.averageRating !== null && (
              <p>
                <span className="stars">★</span>{" "}
                {service.averageRating.toFixed(1)} ·{" "}
                {pluralize(service.reviewCount, "review")}
              </p>
            )}

            {reviewsQuery.isLoading && <p>Loading reviews...</p>}

            {reviewsQuery.error && (
              <p role="alert">Reviews couldn't be loaded.</p>
            )}

            {reviewsQuery.data && reviews.length === 0 && (
              <p>No reviews left</p>
            )}

            {reviews.length > 0 && (
              <ul>
                {reviews.map((review) => (
                  <li className="card stack" key={review.id}>
                    <p aria-label={`${review.rating} out of 5 stars`}>
                      <span className="stars">
                        {"★".repeat(Number(review.rating)) +
                          "☆".repeat(5 - Number(review.rating))}{" "}
                      </span>
                    </p>
                    {review.comment && <p>{review.comment}</p>}
                    <p>
                      {review.clientName} · {formatDate(review.createdAt)}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </article>

        <aside className={`card stack ${styles.sidebar}`}>
          <p className={styles.price}>
            {formatPriceRange(service.priceFrom, service.priceTo)}
          </p>

          {user?.role === "Client" && <OrderServiceForm service={service} />}

          {!user && (
            <p>
              <Link to="/login" state={{ from: `/services/${serviceId}` }}>
                Log in
              </Link>{" "}
              to order this service.
            </p>
          )}

          {isOwner && (
            <div>
              <p>This is your listing.</p>
              <hr
                style={{
                  border: "none",
                  borderTop: "1px solid #e5e7eb11",
                  margin: "16px 0",
                }}
              />
              <div className={styles.actions}>
                <Link
                  className="btn"
                  to={`/freelancer/services/${service.id}/edit`}
                >
                  Edit
                </Link>
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={handleDelete}
                  disabled={deleteMutation.isPending}
                >
                  {deleteMutation.isPending ? "Deleting..." : "Delete"}
                </button>
                <ErrorAlert error={deleteMutation.error} />
              </div>
            </div>
          )}
        </aside>
      </div>
    </main>
  );
}

function OrderServiceForm({ service }: { service: Service }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [price, setPrice] = useState(service.priceFrom.toString());

  const order = useMutation({
    mutationFn: () =>
      apiFetch<Order>("/api/orders", {
        method: "POST",
        body: JSON.stringify({
          serviceId: service.id,
          agreedPrice: Number(price),
        }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      navigate("/orders");
    },
  });

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    order.mutate();
  }

  return (
    <form className="form" onSubmit={handleSubmit}>
      <h2>Order this service</h2>
      <div className="field">
        <label htmlFor="price">Your price (ZAR)</label>
        <input
          id="price"
          type="number"
          min={service.priceFrom}
          max={service.priceTo}
          step={1}
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          required
        />
        <small className="hint">
          Between {formatPriceRange(service.priceFrom, service.priceTo)}
        </small>
      </div>
      <ErrorAlert error={order.error} />
      <button type="submit" className="btn" disabled={order.isPending}>
        {order.isPending ? "Placing order..." : "Place order"}
      </button>
    </form>
  );
}

export default ServiceDetailPage;
