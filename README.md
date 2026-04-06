# Finance Dashboard Backend

This is a backend project for a finance dashboard system. I built this using Node.js, Express and SQLite.

## What I Used

- Node.js with Express for the server
- SQLite as the database (using better-sqlite3)
- JWT for login tokens
- bcryptjs for password hashing

## How to Run

First install the packages:
npm install


Then start the server:

node index.js

Server will start at http://localhost:3000

The database file (finance.db) will be created automatically when you run the server for the first time. No need to set anything up separately.

---
## Roles

I created 3 roles:

- **viewer** - can only see the financial records
- **analyst** - can see records and also access the dashboard summaries
- **admin** - can do everything including creating, updating, deleting records and managing users

## API Endpoints

### Auth (no login needed)

- POST /api/auth/register - create a new account
- POST /api/auth/login - login and get a token

Register example:
```json
{
  "name": "abc",
  "email": "abc@gmail.com",
  "password": "abc123",
  "role": "admin"
}
```

Login example:
```json
{
  "email": "abc@gmail.com",
  "password": "abc123"
}
```

After login you will get a token. Add it to all other requests like this:
Authorization: Bearer your_token_here


### Users (only admin can access)

- GET /api/users - see all users
- GET /api/users/:id - see one user
- PUT /api/users/:id/role - change a user's role
- PUT /api/users/:id/status - make a user active or inactive


### Financial Records

- POST /api/records - create a record (admin only)
- GET /api/records - see all records (all roles)
- GET /api/records/:id - see one record (all roles)
- PUT /api/records/:id - update a record (admin only)
- DELETE /api/records/:id - delete a record (admin only)

Create record example:
```json
{
  "amount": 5000,
  "type": "income",
  "category": "Salary",
  "date": "2024-06-01",
  "notes": "June salary"
}
```

Type should be either income or expense. Date should be in YYYY-MM-DD format.

You can also filter records using query params:
```
GET /api/records?type=expense&category=Food&page=1&limit=10
```

---

### Dashboard (analyst and admin only)

- GET /api/dashboard/summary - total income, total expense and net balance
- GET /api/dashboard/category-totals - totals grouped by category
- GET /api/dashboard/recent - last 5 transactions
- GET /api/dashboard/monthly-trends - monthly breakdown of income and expense

---

## Some Things I Want to Mention

- I used SQLite because it is simple and does not need any extra setup
- When a record is deleted it is not permanently removed, I just mark it as deleted (soft delete)
- Passwords are hashed before saving so plain text is never stored
- JWT tokens expire after 24 hours
- Viewers cannot access the dashboard, only analysts and admins can
