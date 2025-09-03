
import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { api } from "../api.js";

export default function CustomerList() {
  const [data, setData] = useState({ data:[], total:0, page:1, limit:10 });
  const [loading, setLoading] = useState(true);
  const [params, setParams] = useSearchParams();

  const query = {
    search: params.get("search")||"",
    city: params.get("city")||"",
    state: params.get("state")||"",
    pincode: params.get("pincode")||"",
    page: parseInt(params.get("page")||"1"),
    limit: parseInt(params.get("limit")||"10"),
    sort: params.get("sort")||"created_at:desc"
  };

  async function load() {
    setLoading(true);
    try {
      const res = await api.listCustomers(query);
      setData(res);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, [params.toString()]);

  function setFilter(k, v) {
    const next = new URLSearchParams(params.toString());
    if (!v) next.delete(k); else next.set(k, v);
    next.set("page", "1");
    setParams(next);
  }

  function clearFilters() {
    setParams(new URLSearchParams({}));
  }

  return (
    <div className="grid">
      <div className="card">
        <div className="flex justify-between">
          <h2>Customers</h2>
          <Link to="/customers/new"><button>+ New</button></Link>
        </div>

        <div className="grid cols-3" style={{marginTop:12}}>
          <input placeholder="Search name/phone/email" value={query.search} onChange={e=>setFilter("search", e.target.value)} />
          <input placeholder="City" value={query.city} onChange={e=>setFilter("city", e.target.value)} />
          <input placeholder="State" value={query.state} onChange={e=>setFilter("state", e.target.value)} />
          <input placeholder="Pin Code" value={query.pincode} onChange={e=>setFilter("pincode", e.target.value)} />
          <select value={query.sort} onChange={e=>setFilter("sort", e.target.value)}>
            <option value="created_at:desc">Newest</option>
            <option value="first_name:asc">First Name A→Z</option>
            <option value="first_name:desc">First Name Z→A</option>
          </select>
          <div className="flex">
            <button onClick={clearFilters}>Clear Filters</button>
          </div>
        </div>
      </div>

      <div className="card">
        {loading ? <p>Loading...</p> : (
          <table className="table">
            <thead>
              <tr>
                <th>ID</th><th>Name</th><th>Phone</th><th>City</th><th>State</th><th>Pin</th><th>Addresses</th><th></th>
              </tr>
            </thead>
            <tbody>
              {data.data.map(c => (
                <tr key={c.id}>
                  <td>{c.id}</td>
                  <td>{c.first_name} {c.last_name}</td>
                  <td>{c.phone}</td>
                  <td>{c.city}</td>
                  <td>{c.state}</td>
                  <td>{c.pincode}</td>
                  <td>{c.address_count} {c.only_one_address ? <span className="badge">Only One</span> : null}</td>
                  <td>
                    <Link to={`/customers/${c.id}`}><button>Open</button></Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <div className="flex" style={{marginTop:12}}>
          <button disabled={data.page<=1} onClick={()=>setFilter("page", String(data.page-1))}>Prev</button>
          <span className="badge">Page {data.page}</span>
          <button disabled={(data.page*data.limit)>=data.total} onClick={()=>setFilter("page", String(data.page+1))}>Next</button>
        </div>
      </div>
    </div>
  );
}
