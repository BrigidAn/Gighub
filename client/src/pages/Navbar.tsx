import { Link, useNavigate } from "react-router";
import { useAuth } from "../auth/AuthContext";

function Navbar() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const displayName = user?.displayName ?? "";

  return (
    <nav>
      <Link to="/">GigHub</Link>

      {user?.role === "Freelancer" && (
        <Link to="/freelancer/services/new">New listing</Link>
      )}
      {user ? (
        <>
          <span>Hi, {displayName}</span>
          <Link to="/orders">Orders</Link>
          <Link to="/account">Account</Link>
          <button type="button" onClick={handleLogout}>
            Log out
          </button>
        </>
      ) : (
        <>
          <Link to="/login">Log in</Link>
          <Link to="/register">Register</Link>
        </>
      )}
    </nav>
  );
}

export default Navbar;
