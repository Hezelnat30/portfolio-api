import { defineConfig } from "drizzle-kit";

process.loadEnvFile();

const url = process.env.DATABASE_MIGRATION_URL;
if (!url) throw new Error("Database migration url is not set");

export default defineConfig({
    dialect: "postgresql",
    schema: "./src/db/schema/index.ts",
    out: "./drizzle",
    dbCredentials: { url },
    strict: true,
    verbose: true
})
