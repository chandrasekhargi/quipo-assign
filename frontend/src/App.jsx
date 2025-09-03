
import React from "react";
import { Routes, Route, Link, useNavigate } from "react-router-dom";
import CustomerList from "./pages/CustomerList.jsx";
import CustomerCreate from "./pages/CustomerCreate.jsx";
import CustomerDetail from "./pages/CustomerDetail.jsx";
import CustomerEdit from "./pages/CustomerEdit.jsx";

export default function App() {
  return (
    <div className="container">
      <nav className="nav">
        <div className="flex">
          <Link to="/">Dashboard</Link>
          <Link to="/customers/new">New Customer</Link>
        </div>
        <a href="https://github.com/" target="_blank" rel="noreferrer">GitHub</a>
      </nav>
      <Routes>
        <Route path="/" element={<CustomerList />} />
        <Route path="/customers/new" element={<CustomerCreate />} />
        <Route path="/customers/:id" element={<CustomerDetail />} />
        <Route path="/customers/:id/edit" element={<CustomerEdit />} />
      </Routes>
    </div>
  );
}
