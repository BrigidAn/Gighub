import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "../api/client";
import type { Service } from "../api/types";

function App() {
  const {
    data: services,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["services"],
    queryFn: () => apiFetch<Service[]>("/api/services"),
  });

  if (isLoading) {
    return <p>Loading...</p>;
  }

  if (error) {
    return <p>Something went wrong: {error.message}</p>;
  }

  return (
    <main>
      <h1>GigHub</h1>
      <ul>
        {services?.map((service) => (
          <li key={service.id}>
            <h2>{service.title}</h2>
            <p>{service.categoryName}</p>
            <p>
              R{service.priceFrom} – R{service.priceTo}
            </p>
          </li>
        ))}
      </ul>
    </main>
  );
}

export default App;