import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

export function getDbConfig() {
  return {
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "codomax_students",
    waitForConnections: true,
    connectionLimit: 10,
  };
}

export async function createPoolAndInit() {
  const cfg = getDbConfig();
  const bootstrapConn = await mysql.createConnection({
    host: cfg.host,
    port: cfg.port,
    user: cfg.user,
    password: cfg.password,
  });

  await bootstrapConn.query(`CREATE DATABASE IF NOT EXISTS \`${cfg.database}\``);
  await bootstrapConn.end();

  const pool = mysql.createPool(cfg);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS students (
      id INT AUTO_INCREMENT PRIMARY KEY,
      full_name VARCHAR(120) NOT NULL,
      roll_number VARCHAR(20) NOT NULL UNIQUE,
      email VARCHAR(160) NOT NULL UNIQUE,
      phone VARCHAR(15) NOT NULL,
      department VARCHAR(40) NOT NULL,
      year TINYINT NOT NULL,
      cgpa DECIMAL(4, 2) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);

  return pool;
}
