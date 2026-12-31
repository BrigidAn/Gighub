import { Link, NavLink, useNavigate } from "react-router";
import { useAuth } from "../auth/AuthContext";
import styles from "../components/Navbar.module.css";

function Navbar() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const displayName = user?.displayName ?? "";

  return (
    <header className={styles.header}>
      <nav className={`container ${styles.nav}`} aria-label="Main">
        <Link to="/" className={styles.logo}>
          Gig<span>Hub</span>
        </Link>

        <div className={styles.links}>
          {user ? (
            <>
              {user.role === "Freelancer" && (
                <Link to="/freelancer/services/new">New listing</Link>
              )}
              <NavLink to="/orders">My orders</NavLink>
              <NavLink to="/account">Account</NavLink>
              <span className={`muted ${styles.greeting}`}>Hi, {user.displayName}</span>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleLogout}
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <Link to="/login">Log in</Link>
              <Link to="/register" className="btn">
                Register
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}

export default Navbar;
