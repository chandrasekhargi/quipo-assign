
import express from "express";
import cors from "cors";
import morgan from "morgan";
import { db, run, all, get } from "./sqlite.js";
import { validateCustomer, validateAddress } from "./validators.js";

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

// Health check
app.get("/api/health", (req, res) => res.json({ ok: true, ts: Date.now() }));

/**
 * Helpers: pagination and sorting
 */
function parsePaging(req) {
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit) || 10, 1), 100);
  const offset = (page - 1) * limit;
  const sort = (req.query.sort || "created_at:desc").split(":");
  const sortField = ["first_name","last_name","created_at","city","state","pincode","id"].includes(sort[0]) ? sort[0] : "created_at";
  const sortDir = (sort[1] || "desc").toUpperCase() === "ASC" ? "ASC" : "DESC";
  return { page, limit, offset, sortField, sortDir };
}

/**
 * Build WHERE clause for filters (city/state/pincode/search)
 */
function buildFilters(q) {
  const where = [];
  const params = [];
  if (q.city) { where.push("LOWER(c.city)=LOWER(?)"); params.push(q.city); }
  if (q.state) { where.push("LOWER(c.state)=LOWER(?)"); params.push(q.state); }
  if (q.pincode) { where.push("c.pincode=?"); params.push(q.pincode); }
  if (q.search) {
    where.push("(LOWER(c.first_name) LIKE LOWER(?) OR LOWER(c.last_name) LIKE LOWER(?) OR c.phone LIKE ? OR LOWER(c.email) LIKE LOWER(?))");
    params.push(`%${q.search}%`, `%${q.search}%`, `%${q.search}%`, `%${q.search}%`);
  }
  return { where, params };
}

/**
 * Customers list with filters, pagination, sorting
 */
app.get("/api/customers", async (req, res, next) => {
  try {
    const { page, limit, offset, sortField, sortDir } = parsePaging(req);
    const { where, params } = buildFilters(req.query);
    const whereSQL = where.length ? `WHERE ${where.join(" AND ")}` : "";
    const countRow = await get(`SELECT COUNT(*) as total FROM customers c ${whereSQL}`, params);
    const rows = await all(
      `SELECT c.*, 
              (SELECT COUNT(*) FROM addresses a WHERE a.customer_id=c.id) as address_count
       FROM customers c
       ${whereSQL}
       ORDER BY ${sortField} ${sortDir}
       LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );
    res.json({ page, limit, total: countRow.total, data: rows });
  } catch (err) { next(err); }
});

/**
 * Create customer
 */
app.post("/api/customers", async (req, res, next) => {
  try {
    const { valid, errors } = validateCustomer(req.body);
    if (!valid) return res.status(400).json({ errors });
    const { first_name, last_name, phone, email=null, account_type=null, city, state, pincode, address_line } = req.body;

    // Create customer
    const result = await run(
      `INSERT INTO customers(first_name,last_name,phone,email,account_type,city,state,pincode,only_one_address,created_at) 
       VALUES (?,?,?,?,?,?,?,?,?,strftime('%s','now'))`,
      [first_name, last_name, phone, email, account_type, city, state, pincode, 0]
    );
    const customerId = result.lastID;

    // Insert first address
    const addr = validateAddress({ customer_id: customerId, address_line, city, state, pincode });
    if (!addr.valid) return res.status(400).json({ errors: addr.errors });
    await run(
      `INSERT INTO addresses(customer_id,address_line,city,state,pincode,is_default,created_at) 
       VALUES (?,?,?,?,?,1,strftime('%s','now'))`,
      [customerId, address_line, city, state, pincode]
    );

    res.status(201).json({ message: "Customer created successfully", id: customerId });
  } catch (err) { next(err); }
});

/**
 * Read single customer
 */
app.get("/api/customers/:id", async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    const customer = await get("SELECT * FROM customers WHERE id=?", [id]);
    if (!customer) return res.status(404).json({ error: "Customer not found" });
    const addresses = await all("SELECT * FROM addresses WHERE customer_id=? ORDER BY is_default DESC, id ASC", [id]);
    res.json({ ...customer, addresses });
  } catch (err) { next(err); }
});

/**
 * Update customer
 */
app.put("/api/customers/:id", async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    const existing = await get("SELECT * FROM customers WHERE id=?", [id]);
    if (!existing) return res.status(404).json({ error: "Customer not found" });

    const { first_name, last_name, phone, email, account_type, city, state, pincode, only_one_address } = {
      ...existing,
      ...req.body
    };

    const { valid, errors } = validateCustomer({ first_name, last_name, phone, city, state, pincode });
    if (!valid) return res.status(400).json({ errors });

    await run(
      `UPDATE customers SET first_name=?, last_name=?, phone=?, email=?, account_type=?, city=?, state=?, pincode=?, only_one_address=? WHERE id=?`,
      [first_name, last_name, phone, email, account_type, city, state, pincode, only_one_address ? 1 : 0, id]
    );
    res.json({ message: "Customer updated successfully" });
  } catch (err) { next(err); }
});

/**
 * Delete customer (with simple guard: if linked addresses exist, require confirm=true)
 */
app.delete("/api/customers/:id", async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    const count = await get("SELECT COUNT(*) as cnt FROM addresses WHERE customer_id=?", [id]);
    const confirm = req.query.confirm === "true";
    if (count.cnt > 0 && !confirm) {
      return res.status(409).json({ error: "Customer has linked addresses. Pass ?confirm=true to proceed." });
    }
    await run("DELETE FROM addresses WHERE customer_id=?", [id]);
    const info = await run("DELETE FROM customers WHERE id=?", [id]);
    if (info.changes === 0) return res.status(404).json({ error: "Customer not found" });
    res.json({ message: "Customer deleted successfully" });
  } catch (err) { next(err); }
});

/**
 * Addresses: by customer
 */
app.get("/api/customers/:id/addresses", async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    const rows = await all("SELECT * FROM addresses WHERE customer_id=? ORDER BY is_default DESC, id ASC", [id]);
    res.json(rows);
  } catch (err) { next(err); }
});

app.post("/api/customers/:id/addresses", async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    const { address_line, city, state, pincode, is_default=false } = req.body;
    const { valid, errors } = validateAddress({ customer_id: id, address_line, city, state, pincode });
    if (!valid) return res.status(400).json({ errors });

    if (is_default) {
      await run("UPDATE addresses SET is_default=0 WHERE customer_id=?", [id]);
    }
    const result = await run(
      `INSERT INTO addresses(customer_id,address_line,city,state,pincode,is_default,created_at) 
       VALUES (?,?,?,?,?,?,strftime('%s','now'))`,
      [id, address_line, city, state, pincode, is_default ? 1 : 0]
    );
    res.status(201).json({ message: "Address added", id: result.lastID });
  } catch (err) { next(err); }
});

/**
 * Update single address
 */
app.put("/api/addresses/:id", async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    const existing = await get("SELECT * FROM addresses WHERE id=?", [id]);
    if (!existing) return res.status(404).json({ error: "Address not found" });

    const { address_line, city, state, pincode, is_default } = { ...existing, ...req.body };
    const { valid, errors } = validateAddress({ customer_id: existing.customer_id, address_line, city, state, pincode });
    if (!valid) return res.status(400).json({ errors });

    if (is_default) {
      await run("UPDATE addresses SET is_default=0 WHERE customer_id=?", [existing.customer_id]);
    }
    await run(
      "UPDATE addresses SET address_line=?, city=?, state=?, pincode=?, is_default=? WHERE id=?",
      [address_line, city, state, pincode, is_default ? 1 : 0, id]
    );
    res.json({ message: "Address updated" });
  } catch (err) { next(err); }
});

/**
 * Delete address
 */
app.delete("/api/addresses/:id", async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    const info = await run("DELETE FROM addresses WHERE id=?", [id]);
    if (info.changes === 0) return res.status(404).json({ error: "Address not found" });
    res.json({ message: "Address deleted" });
  } catch (err) { next(err); }
});

/**
 * Query addresses: list customers with multiple addresses
 * /api/addresses?multi=true
 */
app.get("/api/addresses", async (req, res, next) => {
  try {
    if (req.query.multi === "true") {
      const rows = await all(
        `SELECT c.id as customer_id, c.first_name, c.last_name, COUNT(a.id) as count
         FROM customers c 
         JOIN addresses a ON a.customer_id=c.id
         GROUP BY c.id
         HAVING COUNT(a.id) > 1
         ORDER BY count DESC`
      );
      return res.json(rows);
    }
    // fallback: list all addresses with filters
    const { where, params } = (function(q) {
      const w = []; const p = [];
      if (q.city) { w.push("LOWER(a.city)=LOWER(?)"); p.push(q.city); }
      if (q.state) { w.push("LOWER(a.state)=LOWER(?)"); p.push(q.state); }
      if (q.pincode) { w.push("a.pincode=?"); p.push(q.pincode); }
      return { where: w, params: p };
    })(req.query);
    const whereSQL = where.length ? `WHERE ${where.join(" AND ")}` : "";
    const rows = await all(
      `SELECT a.*, c.first_name, c.last_name FROM addresses a 
       JOIN customers c ON c.id=a.customer_id
       ${whereSQL}
       ORDER BY a.created_at DESC`
    , params);
    res.json(rows);
  } catch (err) { next(err); }
});

/**
 * Mark "Only One Address" flag if customer truly has one address
 */
app.post("/api/customers/:id/only-one-address", async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    const row = await get("SELECT COUNT(*) as cnt FROM addresses WHERE customer_id=?", [id]);
    const onlyOne = row.cnt === 1 ? 1 : 0;
    await run("UPDATE customers SET only_one_address=? WHERE id=?", [onlyOne, id]);
    res.json({ message: "Flag updated", only_one_address: !!onlyOne });
  } catch (err) { next(err); }
});

/**
 * Error handler
 */
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "Internal Server Error", detail: err.message });
});

app.listen(PORT, () => {
  console.log(`API running on http://localhost:${PORT}`);
});
