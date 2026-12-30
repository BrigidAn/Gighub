import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "../api/client";
import type { Service } from "../api/types";
import { type FormEvent } from "react";
import { Link, useSearchParams } from "react-router";
import ServiceCard from "../components/ServiceCard";

function ServicePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const q = searchParams.get("q") ?? "";

  const {
    data: services,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["services", { q }],
    queryFn: () =>
      q
        ? apiFetch<Service[]>(`/api/services/search?q=${encodeURIComponent(q)}`)
        : apiFetch<Service[]>("/api/services"),
  });

  function handleSearch(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const value = String(new FormData(e.currentTarget).get("q") ?? "").trim();
    setSearchParams(value ? { q: value } : {});
  }

  return (
    <main>
      <h1>Find a freelancer</h1>

      <form key={q} onSubmit={handleSearch} role="search">
        <label htmlFor="q">Describe what you need</label>
        <input
          id="q"
          name="q"
          type="search"
          placeholder="e.g. Designer for my website"
          minLength={3}
          max={300}
        />
        <button type="submit">Search</button>
      </form>

      {q && (
        <p>
          Results for "{q}" <Link to="/">Clear Search</Link>
        </p>
      )}

      {isLoading && <p>Loading...</p>}

      {error && <p role="alert">Something went wrong: {error.message}</p>}

      {services && services.length === 0 && (
        <p>
          {q
            ? "No services matched your search. Try describing what you need in different words."
            : "No services have been listed yet."}
        </p>
      )}

      {services && services.length > 0 && (
        <ul>
          {services.map((service) => (
           <ServiceCard key={service.id} service={service} />
          ))}
        </ul>
      )}
    </main>
  );
}

export default ServicePage;
