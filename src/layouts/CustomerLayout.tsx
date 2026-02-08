import { Outlet } from "react-router-dom";
import Header from "../pages/customer/components/Header";
import Footer from "../pages/customer/components/Footer";

export default function CustomerLayout() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-grow">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}