import { app } from "./app";
import { db, local } from "./db";
import { z } from "zod";
const server = app.listen(
  z.coerce.number().int().positive().max(65535).parse(process.env.PORT),
  local ? "127.0.0.1" : "0.0.0.0",
);
for (const signal of ["SIGINT", "SIGTERM"])
  process.once(signal, () => server.close(() => db.$disconnect()));
