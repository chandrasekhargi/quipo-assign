
# Qwipo Backend (Express + SQLite)

## Setup
```bash
cd backend
npm install
npm run dev   # starts on http://localhost:4000
# optional: seed sample data
npm run seed
```

## API (highlights)
- `GET /api/customers?search=&city=&state=&pincode=&page=&limit=&sort=first_name:asc`
- `POST /api/customers` (first_name, last_name, phone, city, state, pincode, address_line, [email], [account_type])
- `GET /api/customers/:id`
- `PUT /api/customers/:id`
- `DELETE /api/customers/:id?confirm=true`
- `GET /api/customers/:id/addresses`
- `POST /api/customers/:id/addresses`
- `PUT /api/addresses/:id`
- `DELETE /api/addresses/:id`
- `GET /api/addresses?multi=true`
- `POST /api/customers/:id/only-one-address`
