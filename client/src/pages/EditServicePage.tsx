import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate, useParams } from "react-router";
import { ApiError, apiFetch } from "../api/client";
import type { Service, ServiceFormValues } from "../api/types";
import { useAuth } from "../auth/AuthContext";
import ServiceForm from "../components/ServiceForm";
import { toServiceRequest } from "../utils/serviceForm";

function EditServicePage() {
  const { id } = useParams();
  const serviceId = Number(id);
  const isValidId = Number.isInteger(serviceId) && serviceId > 0;
  const { user } = useAuth();

  const { data: service, isLoading, error } = useQuery({
    queryKey: ["service", serviceId],
    queryFn: () => apiFetch<Service>(`/api/services/${serviceId}`),
    enabled: isValidId,
  });

  const notFound = !isValidId || (error instanceof ApiError && error.status === 404);

  if (notFound) {
    return (
      <main>
        <h1>Service not found</h1>
        <Link to="/">Back to services</Link>
      </main>
    );
  }

  if (isLoading) return <p>Loading...</p>;
  if (error) return <p role="alert">Something went wrong: {error.message}</p>;
  if (!service) return null;

  if (service.freelancerId !== user?.id) {
    return (
      <main>
        <h1>You can't edit this listing</h1>
        <Link to={`/services/${service.id}`}>Back to the listing</Link>
      </main>
    );
  }

  return <EditServiceForm service={service} />;
}

function EditServiceForm({ service }: { service: Service }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [values, setValues] = useState<ServiceFormValues>(() => ({
    title: service.title,
    description: service.description,
    categoryId: service.categoryId.toString(),
    priceFrom: service.priceFrom.toString(),
    priceTo: service.priceTo.toString(),
  }));

  const update = useMutation({
    mutationFn: () =>
      apiFetch<Service>(`/api/services/${service.id}`, {
        method: "PUT",
        body: JSON.stringify(toServiceRequest(values)),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["services"] });
      queryClient.invalidateQueries({ queryKey: ["service", service.id] });
      navigate(`/services/${service.id}`);
    },
  });

  return (
    <main className="container page">
      <Link to={`/services/${service.id}`}>← Back to listing</Link>
      <h1>Edit listing</h1>
      <ServiceForm
        values={values}
        onChange={setValues}
        onSubmit={() => update.mutate()}
        isSubmitting={update.isPending}
        submitLabel="Save changes"
        error={update.error}
      />
    </main>
  );
}

export default EditServicePage;