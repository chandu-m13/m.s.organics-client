import { Outlet, NavLink } from "react-router-dom";

export default function OrdersLayout() {
  return (
    <div>
      <h1>Orders</h1>
      <nav>
        <NavLink to="requests">Requests</NavLink> |{" "}
        <NavLink to="manage">Manage</NavLink>
      </nav>
      <div style={{ marginTop: 10 }}>
        <Outlet /> {/* Nested child routes render here */}
      </div>
    </div>
  );
}
