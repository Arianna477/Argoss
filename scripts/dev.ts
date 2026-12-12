import "dotenv/config";
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync, unlinkSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { createServer } from "vite";
const url = new URL(process.env.DATABASE_URL!);
if (
  process.env.NODE_ENV !== "development" ||
  process.env.AUTH_MODE !== "local" ||
  url.host !== "127.0.0.1:55432" ||
  process.env.DIRECT_URL !== url.href
)
  throw Error("Inicio exclusivo para desarrollo local");
const bin = "node_modules/@embedded-postgres/windows-x64/native/bin/";
const dir = ".local/pg";
const key = () => randomBytes(32).toString("hex");
mkdirSync(".local", { recursive: true });
if (!existsSync(".local/accounts.json"))
  writeFileSync(
    ".local/accounts.json",
    JSON.stringify({ admin: key(), client: key() }, null, 2),
    { flag: "wx" },
  );
if (process.platform === "win32") {
  if (!existsSync(dir + "/PG_VERSION")) {
    const pass = ".local/init.pass";
    writeFileSync(pass, url.password + "\n", { flag: "wx" });
    try {
      execFileSync(
        bin + "initdb.exe",
        [
          "-D",
          dir,
          "-U",
          "postgres",
          "--encoding=UTF8",
          "--locale=C",
          "--auth=scram-sha-256",
          "--pwfile=" + pass,
        ],
        { stdio: "inherit" },
      );
    } finally {
      unlinkSync(pass);
    }
  }
  if (spawnSync(bin + "pg_ctl.exe", ["status", "-D", dir]).status !== 0)
    execFileSync(
      bin + "pg_ctl.exe",
      [
        "start",
        "-D",
        dir,
        "-l",
        ".local/pg.log",
        "-o",
        "-h 127.0.0.1 -p 55432",
        "-w",
      ],
      { stdio: "inherit" },
    );
}
const run = (...args: string[]) =>
  execFileSync(process.execPath, args, { stdio: "inherit" });
run("node_modules/prisma/build/index.js", "migrate", "deploy");
run("--import", "tsx", "scripts/seed.ts");
await import("../apps/api/src/server");
const web = await createServer({ root: "apps/web" });
await web.listen();
web.printUrls();
for (const signal of ["SIGINT", "SIGTERM"])
  process.once(signal, () => web.close());
