
const API = "/api";

async function http(method, url, body) {
  const res = await fetch(`${API}${url}`, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || JSON.stringify(err));
  }
  return res.json();
}

export const api = {
  listCustomers: (params={}) => {
    const q = new URLSearchParams(params).toString();
    return http("GET", `/customers?${q}`);
  },
  createCustomer: (data) => http("POST", "/customers", data),
  getCustomer: (id) => http("GET", `/customers/${id}`),
  updateCustomer: (id, data) => http("PUT", `/customers/${id}`, data),
  deleteCustomer: (id, confirm=false) => http("DELETE", `/customers/${id}?confirm=${confirm}`),

  listAddresses: (customerId) => http("GET", `/customers/${customerId}/addresses`),
  addAddress: (customerId, data) => http("POST", `/customers/${customerId}/addresses`, data),
  updateAddress: (id, data) => http("PUT", `/addresses/${id}`, data),
  deleteAddress: (id) => http("DELETE", `/addresses/${id}`),
  multiAddressCustomers: () => http("GET", "/addresses?multi=true"),
  refreshOnlyOne: (customerId) => http("POST", `/customers/${customerId}/only-one-address`)
};
