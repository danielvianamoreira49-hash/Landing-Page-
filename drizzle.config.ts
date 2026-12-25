import { defineConfig } from "drizzle-kit";

export default defineConfig({
  dialect: "postgresql",
  schema: "./drizzle/schema.ts",
  out: "./drizzle/neon-migrations",
  dbCredentials: {
    url: process.env["NEON_DATABASE_URL"] ?? "",
  },
});
