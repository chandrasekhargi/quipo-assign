
import { run } from "./sqlite.js";

async function seed() {
  const first = await run(
    `INSERT INTO customers(first_name,last_name,phone,email,account_type,city,state,pincode,only_one_address,created_at)
     VALUES (?,?,?,?,?,?,?,?,?,strftime('%s','now'))`,
    ["Asha","Verma","9876543210","asha@example.com","regular","Hyderabad","Telangana","500001",0]
  );
  const cid = first.lastID;
  await run(
    `INSERT INTO addresses(customer_id,address_line,city,state,pincode,is_default,created_at) 
     VALUES (?,?,?,?,?,1,strftime('%s','now'))`,
    [cid, "Flat 101, Green View", "Hyderabad", "Telangana", "500001"]
  );
  await run(
    `INSERT INTO addresses(customer_id,address_line,city,state,pincode,is_default,created_at) 
     VALUES (?,?,?,?,?,0,strftime('%s','now'))`,
    [cid, "Plot 12, Jubilee Hills", "Hyderabad", "Telangana", "500033"]
  );
  console.log("Seeded!");
}

seed().catch(console.error);
