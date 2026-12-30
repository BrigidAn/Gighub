import { Link } from "react-router";
import type { Service } from "../api/types";
import { formatPriceRange } from "../utils/format";

type ServiceCardProps = {
  service: Service;
};

function ServiceCard({ service }: ServiceCardProps) {
  return (
    <li>
      <Link to={`/services/${service.id}`}>
        <h2>{service.title}</h2>
      </Link>
      <p>
        {service.categoryName} · by {service.freelancerName}
      </p>
      <p>{formatPriceRange(service.priceFrom, service.priceTo)}</p>
      {service.averageRating !== null ? (
        <p aria-label={`Rated ${service.averageRating.toFixed(1)} out of 5 from ${service.reviewCount} reviews`}>
         ★ {service.averageRating.toFixed(1)} ({service.reviewCount})
        </p>
      ) : (
        <p>No reviews yet</p>
      )}
    </li>
  );
}

export default ServiceCard;
