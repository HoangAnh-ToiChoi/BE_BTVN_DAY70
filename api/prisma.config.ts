import "dotenv/config";
import { defineConfig } from "prisma/config";
import { dbConfig } from "./configs/db.js";

const { host, port, user, password, database } = dbConfig;
const databaseUrl = `mysql://${encodeURIComponent(user)}:${encodeURIComponent(password)}@${host}:${port}/${database}`;

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: databaseUrl,
  },
});
