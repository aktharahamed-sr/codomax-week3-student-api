import dotenv from "dotenv";
import { createPoolAndInit } from "./config/db.js";
import { createMysqlStudentRepo } from "./repositories/mysqlStudentRepo.js";
import { createApp } from "./app.js";

dotenv.config();

const PORT = Number(process.env.PORT || 5000);

async function start() {
  const pool = await createPoolAndInit();
  const repo = createMysqlStudentRepo(pool);
  const app = createApp(repo);

  app.listen(PORT, () => {
    console.log(`Student Management REST API running on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error("Failed to start server:", err.message);
  process.exit(1);
});
