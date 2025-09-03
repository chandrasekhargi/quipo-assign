
import { useEffect, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { api } from "../api.js";
import AddressForm from "../components/AddressForm.jsx";

export default function CustomerDetail() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [newAddr, setNewAddr] = useState({});
  const navigate = useNavigate();

  async function load() {
    const res = await api.getCustomer(id);
    setData(res);
  }
  useEffect(() => { load(); }, [id]);

  async function addAddress() {
    await api.addAddress(id, newAddr);
    setNewAddr({});
    await api.refreshOnlyOne(id);
    await load();
  }

  async function del() {
    if (!confirm("Delete this customer?")) return;
    try {
      await api.deleteCustomer(id, true);
      alert("Deleted");
      navigate("/");
    } catch (e) {
      alert(e.message);
    }
  }

  if (!data) return <p>Loading...</p>;

  return (
    <div className="grid">
      <div className="card">
        <div className="flex justify-between">
          <h2>Customer #{data.id}</h2>
          <div className="flex">
            <Link to={`/customers/${id}/edit`}><button>Edit</button></Link>
            <button onClick={del}>Delete</button>
          </div>
        </div>
        <p><b>{data.first_name} {data.last_name}</b> — {data.phone}</p>
        <p>{data.city}, {data.state} - {data.pincode}</p>
        <p>Flag: {data.only_one_address ? <span className="badge">Only One Address</span> : <span className="badge">Multiple/Unknown</span>}</p>
      </div>

      <div className="card">
        <h3>Addresses</h3>
        {data.addresses.length === 0 ? <p>No addresses yet</p> : (
          <table className="table">
            <thead><tr><th>ID</th><th>Address</th><th>City</th><th>State</th><th>Pin</th><th>Default</th><th></th></tr></thead>
            <tbody>
              {data.addresses.map(a => (
                <tr key={a.id}>
                  <td>{a.id}</td>
                  <td>{a.address_line}</td>
                  <td>{a.city}</td>
                  <td>{a.state}</td>
                  <td>{a.pincode}</td>
                  <td>{a.is_default ? "Yes" : "No"}</td>
                  <td>
                    <button onClick={async ()=>{ await api.updateAddress(a.id, { is_default: true }); await load(); }}>Make Default</button>
                    <button onClick={async ()=>{ if(confirm("Delete address?")) { await api.deleteAddress(a.id); await api.refreshOnlyOne(id); await load(); } }}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="card">
        <h3>Add Address</h3>
        <AddressForm value={newAddr} onChange={setNewAddr} />
        <div className="flex"><button onClick={addAddress}>Add</button></div>
      </div>
    </div>
  );
}
