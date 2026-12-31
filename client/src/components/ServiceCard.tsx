import { Link } from "react-router";
import type { Service } from "../api/types";
import { formatPriceRange } from "../utils/format";
import styles from "../components/ServiceCard.module.css";
import { useAuth } from "../auth/AuthContext";

type ServiceCardProps = {
  service: Service;
};

function ServiceCard({ service }: ServiceCardProps) {
  const { user } = useAuth();
  const isMine = user?.id === service.freelancerId;

  return (
    <li className={`card stack ${styles.card}`}>
      <div className={styles.header}>
        <Link to={`/services/${service.id}`} className={styles.titleLink}>
          <h2>{service.title}</h2>
        </Link>
        {isMine && <span className="badge">Your listing</span>}
      </div>
      <p className="muted">
        {service.categoryName} · by {service.freelancerName}
      </p>
      <p className={styles.price}>
        {formatPriceRange(service.priceFrom, service.priceTo)}
      </p>
      {service.averageRating !== null ? (
        <p
          aria-label={`Rated ${service.averageRating.toFixed(1)} out of 5 from ${service.reviewCount} reviews`}
        >
          <span className="stars">★</span> {service.averageRating.toFixed(1)}{" "}
          <span className="muted">({service.reviewCount})</span>
        </p>
      ) : (
        <p className="muted">No reviews yet</p>
      )}
    </li>
  );
}

export default ServiceCard;
