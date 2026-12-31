import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "../api/client";
import type { Service } from "../api/types";
import { type FormEvent } from "react";
import { Link, useSearchParams } from "react-router";
import ServiceCard from "../components/ServiceCard";
import styles from "../pages/ServicesPage.module.css";
import { useAuth } from "../auth/AuthContext";

function ServicesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const q = searchParams.get("q") ?? "";
  const { user } = useAuth();
  const isFreelancer = user?.role === "Freelancer";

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
    <main className="container page">
      <section className={styles.hero}>
        <h1>{isFreelancer ? "Browse the marketplace" : "Find a freelancer"}</h1>
        <p className="muted">
          {isFreelancer
            ? "See how your listings appear to clients and what others offer."
            : "Describe what you need in plain words. Our AI finds the right freelancer."}
        </p>

        {isFreelancer && (
          <Link to="/freelancer/services/new" className={`btn ${styles.cta}`}>
            ✨ Create a listing with AI
          </Link>
        )}
        
        <form key={q} onSubmit={handleSearch} role="search">
          <label htmlFor="q" className="visually-hidden">
            Describe what you need
          </label>
          <div className={styles.searchRow}>
            <input
              id="q"
              name="q"
              type="search"
              defaultValue={q}
              placeholder="e.g. photos for my wedding in Joburg"
              minLength={3}
              maxLength={300}
            />
            <button type="submit" className="btn">
              Search
            </button>
          </div>
        </form>
      </section>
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
        <ul className="grid">
          {services.map((service) => (
            <ServiceCard key={service.id} service={service} />
          ))}
        </ul>
      )}
    </main>
  );
}

export default ServicesPage;
