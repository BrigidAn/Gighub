import { Route, Routes } from "react-router";
import Navbar from "./components/Navbar";
import ServicesPage from "./pages/ServicesPage";
import LoginPage from "./pages/LoginPage";
import AccountPage from "./pages/AccountPage";
import { RequireAuth } from "./auth/RequireAuth";
import RegisterPage from "./pages/RegisterPage";
import ServiceDetailPage from "./pages/ServiceDetailPage";
import NewServicePage from "./pages/NewServicePage";
import EditServicePage from "./pages/EditServicePage";
import OrdersPage from "./pages/OrdersPage";

function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<ServicesPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/services/:id" element={<ServiceDetailPage />} />

        <Route element={<RequireAuth />}>
          <Route path="/account" element={<AccountPage />} />
          <Route path="/orders" element={<OrdersPage />} />
        </Route>
        <Route element={<RequireAuth role="Freelancer" />}>
          <Route path="/freelancer/services/new" element={<NewServicePage />} />
          <Route path="/freelancer/services/:id/edit" element={<EditServicePage />}/>
        </Route>
      </Routes>
    </>
  );
}

export default App;
