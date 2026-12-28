import { Route, Routes } from "react-router";
import Navbar from "./pages/Navbar";
import ServicesPage from "./pages/ServicesPage";
import LoginPage from "./pages/LoginPage";
import AccountPage from "./pages/AccountPage";
import { RequireAuth } from "./auth/RequireAuth";
import RegisterPage from "./pages/RegisterPage";

function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<ServicesPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route element={<RequireAuth />}>
          <Route path="/account" element={<AccountPage />} />
        </Route>
      </Routes>
    </>
  );
}

export default App;