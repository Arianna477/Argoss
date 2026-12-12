import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { z } from "zod";
const connectionString = z
  .url({ protocol: /^postgres(ql)?$/ })
  .parse(process.env.DATABASE_URL);
export const local =
  process.env.NODE_ENV === "development" &&
  process.env.AUTH_MODE === "local" &&
  new URL(connectionString).host === "127.0.0.1:55432";
export const db = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});
