import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  datasource: {
    // Read directly so `prisma generate` still works when DATABASE_URL isn't set.
    url: process.env.DATABASE_URL ?? "",
  },
});
