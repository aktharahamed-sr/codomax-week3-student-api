function mapRow(row) {
  return {
    id: row.id,
    fullName: row.full_name,
    rollNumber: row.roll_number,
    email: row.email,
    phone: row.phone,
    department: row.department,
    year: Number(row.year),
    cgpa: Number(row.cgpa),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function createMysqlStudentRepo(pool) {
  return {
    async ping() {
      await pool.query("SELECT 1");
      return true;
    },

    async findAll({ q = "", department = "" } = {}) {
      const conditions = [];
      const params = [];

      if (department && department !== "ALL") {
        conditions.push("department = ?");
        params.push(department);
      }
      if (q) {
        conditions.push(
          "(full_name LIKE ? OR roll_number LIKE ? OR email LIKE ? OR department LIKE ?)"
        );
        const like = `%${q}%`;
        params.push(like, like, like, like);
      }

      const whereClause = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
      const [rows] = await pool.query(
        `SELECT * FROM students ${whereClause} ORDER BY id DESC`,
        params
      );
      return rows.map(mapRow);
    },

    async findById(id) {
      const [rows] = await pool.query("SELECT * FROM students WHERE id = ?", [id]);
      return rows.length ? mapRow(rows[0]) : null;
    },

    async create(data) {
      const [result] = await pool.query(
        `INSERT INTO students (full_name, roll_number, email, phone, department, year, cgpa)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          data.fullName,
          data.rollNumber,
          data.email,
          data.phone,
          data.department,
          data.year,
          data.cgpa,
        ]
      );
      return this.findById(result.insertId);
    },

    async update(id, data) {
      const [result] = await pool.query(
        `UPDATE students
         SET full_name = ?, roll_number = ?, email = ?, phone = ?, department = ?, year = ?, cgpa = ?
         WHERE id = ?`,
        [
          data.fullName,
          data.rollNumber,
          data.email,
          data.phone,
          data.department,
          data.year,
          data.cgpa,
          id,
        ]
      );
      if (result.affectedRows === 0) return null;
      return this.findById(id);
    },

    async remove(id) {
      const [result] = await pool.query("DELETE FROM students WHERE id = ?", [id]);
      return result.affectedRows > 0;
    },
  };
}
