
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api.js";
import CustomerForm from "../components/CustomerForm.jsx";

export default function CustomerCreate() {
  const [form, setForm] = useState({});
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  async function submit(e) {
    e.preventDefault();
    setError(null);
    try {
      const res = await api.createCustomer(form);
      alert("Created!");
      navigate(`/customers/${res.id}`);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <form className="grid" onSubmit={submit}>
      <h2>New Customer</h2>
      {error && <div className="card" style={{borderColor:"#733"}}>{String(error)}</div>}
      <CustomerForm value={form} onChange={setForm} />
      <div><button type="submit">Save</button></div>
    </form>
  );
}
