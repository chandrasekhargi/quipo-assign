
function isNonEmptyString(v) {
  return typeof v === "string" && v.trim().length > 0;
}

function isPhone(v) {
  return typeof v === "string" && /^[0-9+\-\s]{7,15}$/.test(v.trim());
}

function isPin(v) {
  return typeof v === "string" && /^[0-9]{4,10}$/.test(v.trim());
}

export function validateCustomer(body) {
  const errors = {};
  if (!isNonEmptyString(body.first_name)) errors.first_name = "First name is required";
  if (!isNonEmptyString(body.last_name)) errors.last_name = "Last name is required";
  if (!isPhone(body.phone)) errors.phone = "Phone should be 7-15 digits";
  if (!isNonEmptyString(body.city)) errors.city = "City is required";
  if (!isNonEmptyString(body.state)) errors.state = "State is required";
  if (!isPin(body.pincode)) errors.pincode = "Pin/Zip must be 4-10 digits";
  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateAddress(body) {
  const errors = {};
  if (!body.customer_id && body.customer_id !== 0) errors.customer_id = "Customer id missing";
  if (!isNonEmptyString(body.address_line)) errors.address_line = "Address is required";
  if (!isNonEmptyString(body.city)) errors.city = "City is required";
  if (!isNonEmptyString(body.state)) errors.state = "State is required";
  if (!isPin(body.pincode)) errors.pincode = "Pin/Zip must be 4-10 digits";
  return { valid: Object.keys(errors).length === 0, errors };
}
