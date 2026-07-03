import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    // Forzamos la ruta directa al archivo local de SQLite
    url: "file:./dev.db",
  },
});