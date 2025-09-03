
import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { api } from "../api.js";
import CustomerForm from "../components/CustomerForm.jsx";

export default function CustomerEdit() {
  const { id } = useParams();
  const [form, setForm] = useState(null);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    api.getCustomer(id).then(c => {
      setForm({ ...c, address_line: (c.addresses[0]?.address_line||""), city: c.city, state: c.state, pincode: c.pincode });
    });
  }, [id]);

  if (!form) return <p>Loading...</p>;

  async function submit(e) {
    e.preventDefault();
    setError(null);
    try {
      const { address_line, ...rest } = form;
      await api.updateCustomer(id, rest);
      alert("Updated!");
      navigate(`/customers/${id}`);
    } catch (err) { setError(err.message); }
  }

  return (
    <form className="grid" onSubmit={submit}>
      <h2>Edit Customer</h2>
      {error && <div className="card" style={{borderColor:"#733"}}>{String(error)}</div>}
      <CustomerForm value={form} onChange={setForm} />
      <div><button type="submit">Save Changes</button></div>
    </form>
  );
}
