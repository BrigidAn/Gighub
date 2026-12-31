import { Link } from "react-router";
import { useAuth } from "../auth/AuthContext";

export default function AccountPage() {
  const { user } = useAuth();

  return (
    <main className="container page">
      <section className="card stack narrow" aria-labelledby="account-title">
        <h1 id="account-title">{user?.displayName ?? "Account"}</h1>
        {user && (
          <p>
            <span className="badge">{user.role}</span>
          </p>
        )}
        <p className="muted">Manage your account and jump back into GigHub.</p>

        <div className="stack">
          <h2>Quick links</h2>
          <Link className="btn btn-secondary" to="/orders">
            My orders
          </Link>
          {user?.role === "Freelancer" ? (
            <Link className="btn" to="/freelancer/services/new">
              Create a listing
            </Link>
          ) : (
            <Link className="btn" to="/">
              Browse services
            </Link>
          )}
        </div>
      </section>
    </main>
  );
}
