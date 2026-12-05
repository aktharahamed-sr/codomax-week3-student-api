import test from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../src/app.js";

function createMemoryRepo() {
  let seq = 1;
  const rows = [];

  return {
    async ping() {
      return true;
    },
    async findAll({ q = "", department = "" } = {}) {
      const needle = q.toLowerCase();
      return rows.filter((r) => {
        const deptOk = !department || department === "ALL" || r.department === department;
        const qOk =
          !needle ||
          r.fullName.toLowerCase().includes(needle) ||
          r.rollNumber.toLowerCase().includes(needle) ||
          r.email.toLowerCase().includes(needle) ||
          r.department.toLowerCase().includes(needle);
        return deptOk && qOk;
      });
    },
    async findById(id) {
      return rows.find((r) => r.id === id) || null;
    },
    async create(data) {
      if (rows.some((r) => r.rollNumber === data.rollNumber || r.email === data.email)) {
        const err = new Error("Duplicate entry");
        err.code = "DUPLICATE_ENTRY";
        throw err;
      }
      const record = { id: seq++, ...data };
      rows.unshift(record);
      return record;
    },
    async update(id, data) {
      const idx = rows.findIndex((r) => r.id === id);
      if (idx === -1) return null;
      if (
        rows.some(
          (r) => r.id !== id && (r.rollNumber === data.rollNumber || r.email === data.email)
        )
      ) {
        const err = new Error("Duplicate entry");
        err.code = "DUPLICATE_ENTRY";
        throw err;
      }
      rows[idx] = { ...rows[idx], ...data };
      return rows[idx];
    },
    async remove(id) {
      const idx = rows.findIndex((r) => r.id === id);
      if (idx === -1) return false;
      rows.splice(idx, 1);
      return true;
    },
  };
}

test("Student REST API full CRUD + search + validation lifecycle", async () => {
  const app = createApp(createMemoryRepo());
  const server = await new Promise((resolve) => {
    const s = app.listen(0, () => resolve(s));
  });
  const baseUrl = `http://127.0.0.1:${server.address().port}`;

  try {
    const health = await fetch(`${baseUrl}/api/health`).then((r) => r.json());
    assert.equal(health.status, "ok");

    // Create
    const createRes = await fetch(`${baseUrl}/api/students`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: "Akthar Ahamed SR",
        rollNumber: "211423104001",
        email: "aktharahamed08@gmail.com",
        phone: "9876543210",
        department: "CSE",
        year: 3,
        cgpa: 8.85,
      }),
    });
    assert.equal(createRes.status, 201);
    const created = await createRes.json();
    assert.equal(created.data.id, 1);

    // Duplicate rejected
    const dupRes = await fetch(`${baseUrl}/api/students`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: "Duplicate Test",
        rollNumber: "211423104001",
        email: "other@example.edu",
        phone: "9876543211",
        department: "CSE",
        year: 3,
        cgpa: 8.1,
      }),
    });
    assert.equal(dupRes.status, 409);

    // List & search
    const listRes = await fetch(`${baseUrl}/api/students?q=Akthar`).then((r) => r.json());
    assert.equal(listRes.count, 1);

    // Update
    const putRes = await fetch(`${baseUrl}/api/students/1`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: "Akthar Ahamed SR",
        rollNumber: "211423104001",
        email: "aktharahamed08@gmail.com",
        phone: "9876543210",
        department: "CSE",
        year: 4,
        cgpa: 9.0,
      }),
    });
    assert.equal(putRes.status, 200);
    const updated = await putRes.json();
    assert.equal(updated.data.year, 4);

    // Delete
    const delRes = await fetch(`${baseUrl}/api/students/1`, { method: "DELETE" });
    assert.equal(delRes.status, 200);

    const afterDel = await fetch(`${baseUrl}/api/students/1`);
    assert.equal(afterDel.status, 404);
  } finally {
    server.close();
  }
});
