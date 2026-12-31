import { useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router";
import { ApiError, apiFetch } from "../api/client";
import type { AuthResponse, Role } from "../api/types";
import { useAuth } from "../auth/AuthContext";

function RegisterPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [role, setRole] = useState<Role>("Client");

  const mutation = useMutation({
    mutationFn: () =>
      apiFetch<AuthResponse>("/api/auth/register", {
        method: "POST",
        body: JSON.stringify({ displayName, email, role, password }),
      }),
    onSuccess: (response) => {
      login(response);
      navigate("/");
    },
  });

  const messages =
    mutation.error instanceof ApiError
      ? Object.values(mutation.error.fieldErrors ?? {}).flat()
      : [];

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    mutation.mutate();
  }

  return (
    <main className="container page">
      <h1>Register</h1>
      <form className="card form narrow" onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="displayName">Display name</label>
          <input
            id="displayName"
            type="text"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            autoComplete="name"
            required
          />
        </div>

        <div className="field">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            required
          />
        </div>

        <div className="field">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
            required
          />
        </div>

        <div className="field">
          <fieldset>
            <legend>I want to</legend>
            <label>
              <input
                type="radio"
                name="role"
                value="Client"
                checked={role === "Client"}
                onChange={() => setRole("Client")}
              />
              Hire freelancers
            </label>
            <label>
              <input
                type="radio"
                name="role"
                value="Freelancer"
                checked={role === "Freelancer"}
                onChange={() => setRole("Freelancer")}
              />
              Offer my services
            </label>
          </fieldset>
        </div>

        {mutation.error && (
          <div role="alert">
            <p>{mutation.error.message}</p>
            {messages.length > 0 && (
              <ul>
                {messages.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
            )}
          </div>
        )}

        <button className="btn" type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? "Creating account..." : "Create account"}
        </button>
      </form>

      <p className="narrow">
        Already have an account? <Link to="/login">Log in</Link>
      </p>
    </main>
  );
}

export default RegisterPage;
