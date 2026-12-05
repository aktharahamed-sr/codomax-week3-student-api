# Student Management REST API — Codomax Internship (Week 3)

RESTful backend service built with **Node.js, Express.js, and MySQL (`mysql2/promise`)** for registering, retrieving, updating, searching, and deleting student records.

## Endpoints
- `GET /api/health` — Checks server & MySQL database connectivity.
- `GET /api/students?q=&department=` — Retrieves all students with optional search and department filter.
- `GET /api/students/:id` — Retrieves a single student by ID.
- `POST /api/students` — Registers a new student with payload validation & duplicate checks.
- `PUT /api/students/:id` — Updates an existing student record.
- `DELETE /api/students/:id` — Deletes a student record.

## Setup
1. Copy `.env.example` to `.env` and set your MySQL credentials.
2. Run `sql/schema.sql` in MySQL (or let `npm start` auto-create the database and `students` table).
3. Install dependencies and start:
```bash
npm install
npm start
```

## Testing
- Run automated API tests:
```bash
npm test
```
- Import `postman/Student_Management_API.postman_collection.json` into Postman to test all endpoints.
