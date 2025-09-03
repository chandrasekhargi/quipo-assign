
import React from "react";

export default function AddressForm({ value, onChange }) {
  function set(k, v) { onChange({ ...value, [k]: v }); }
  return (
    <div className="grid cols-3">
      <label>Address Line
        <input value={value.address_line||""} onChange={e=>set("address_line", e.target.value)} />
      </label>
      <label>City
        <input value={value.city||""} onChange={e=>set("city", e.target.value)} />
      </label>
      <label>State
        <input value={value.state||""} onChange={e=>set("state", e.target.value)} />
      </label>
      <label>Pin Code
        <input value={value.pincode||""} onChange={e=>set("pincode", e.target.value)} />
      </label>
      <label style={{display:"flex", alignItems:"center", gap:8}}>
        <input type="checkbox" checked={!!value.is_default} onChange={e=>set("is_default", e.target.checked)} />
        Default
      </label>
    </div>
  );
}
