
import React from "react";

export default function CustomerForm({ value, onChange }) {
  function set(k, v) { onChange({ ...value, [k]: v }); }
  return (
    <div className="grid cols-3">
      <div className="card">
        <h3>Personal</h3>
        <div className="grid cols-2">
          <label>
            First Name
            <input value={value.first_name||""} onChange={e=>set("first_name", e.target.value)} />
          </label>
          <label>
            Last Name
            <input value={value.last_name||""} onChange={e=>set("last_name", e.target.value)} />
          </label>
          <label>
            Phone
            <input value={value.phone||""} onChange={e=>set("phone", e.target.value)} />
          </label>
          <label>
            Email
            <input value={value.email||""} onChange={e=>set("email", e.target.value)} />
          </label>
          <label>
            Account Type
            <select value={value.account_type||""} onChange={e=>set("account_type", e.target.value)}>
              <option value="">Select</option>
              <option value="regular">Regular</option>
              <option value="vip">VIP</option>
            </select>
          </label>
        </div>
      </div>
      <div className="card">
        <h3>Primary Address</h3>
        <label>Address Line
          <input value={value.address_line||""} onChange={e=>set("address_line", e.target.value)} />
        </label>
        <div className="grid cols-3">
          <label>City
            <input value={value.city||""} onChange={e=>set("city", e.target.value)} />
          </label>
          <label>State
            <input value={value.state||""} onChange={e=>set("state", e.target.value)} />
          </label>
          <label>Pin Code
            <input value={value.pincode||""} onChange={e=>set("pincode", e.target.value)} />
          </label>
        </div>
      </div>
      <div className="card">
        <h3>Flags</h3>
        <div className="flex">
          <span className="badge">{value.only_one_address ? "Only One Address" : "Multiple/Unknown"}</span>
        </div>
        <p style={{opacity:0.7}}>This flag auto-updates after you add/delete addresses.</p>
      </div>
    </div>
  );
}
