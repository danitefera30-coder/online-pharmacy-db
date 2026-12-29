# HaramayaCare — Online Pharmacy Management System

A student project built with HTML, CSS, JavaScript, Node.js/Express and MySQL 8.

## Included features
- Responsive pharmacy storefront and medicine search/filter
- 60 demonstration catalog items with prices stored/displayed in Ethiopian Birr (ETB)
- Customer registration and login (bcrypt password hashing + JWT)
- Customer cart, checkout, order history and order statuses
- Role-protected medicine administration and order management API
- MySQL transaction when placing an order and stock validation

## Project folders
- `frontend/` — website files
- `backend/` — Node.js API and server
- `database/schema.sql` — database, tables and 60 sample medicines

## Setup (Windows)
1. Install Node.js and MySQL Server 8.0.
2. Open MySQL Workbench, connect to your local MySQL server.
3. Open `database/schema.sql` and execute the complete script.
4. Open a terminal in the `backend` folder.
5. Run `npm install`.
6. Copy `.env.example` to `.env`.
7. Edit `.env` and enter your own MySQL password. Change `JWT_SECRET` to a long random secret.
8. Run `npm start`.
9. Open `http://10.232.95.15:3000` in your browser.

## Important first admin account setup
Public registration deliberately creates customer accounts only. To create an administrator:
1. Register a normal account using the website.
2. In MySQL Workbench execute this query, replacing the email with the account you registered:

   `UPDATE users SET role='admin' WHERE email='your-email@example.com';`

3. Log out and log in again so the new role is included in your token.

A pharmacist can be assigned similarly with role `pharmacist`.

## API overview
- `GET /api/health`
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/products?search=...&category=...`
- `GET /api/products/categories`
- `POST /api/products` (admin/pharmacist)
- `PUT /api/products/:id` (admin/pharmacist)
- `DELETE /api/products/:id` (admin)
- `POST /api/orders` (logged-in customer)
- `GET /api/orders/my` (logged-in customer)
- `GET /api/orders` (admin/pharmacist)
- `PATCH /api/orders/:id/status` (admin/pharmacist)

## Currency and medicine safety
All catalog prices and order totals use ETB. The included prices and stock are sample academic data and must be checked against real local pharmacy prices before any real-world use. Prescription medicines are marked and cannot be ordered through the basic customer checkout until a pharmacist has verified the prescription. This is an academic demonstration, not a licensed pharmacy service.

## Troubleshooting
- `ECONNREFUSED` on port 3306: start MySQL Server.
- `Access denied for user`: check DB_USER and DB_PASSWORD in `.env`.
- `Unknown database`: execute `database/schema.sql`.
- `EADDRINUSE` on port 3000: stop the other Node process or change PORT in `.env`.
