import { createClient } from "@supabase/supabase-js";
import { db, local } from "./db";
import { z } from "zod";
import { readFileSync } from "node:fs";
const mode = z.enum(["local", "supabase"]).parse(process.env.AUTH_MODE);
if (mode === "local" && !local) throw Error("Acceso local restringido");
const auth = local
  ? null
  : createClient(
      z.url({ protocol: /^https$/ }).parse(process.env.SUPABASE_URL),
      z.string().min(12).parse(process.env.SUPABASE_PUBLISHABLE_KEY),
      { auth: { persistSession: false, autoRefreshToken: false } },
    );
export async function identity(token: string) {
  if (!token) return null;
  if (local) {
    const keys = JSON.parse(readFileSync(".local/accounts.json", "utf8"));
    const role =
      token === keys.admin ? "ADMIN" : token === keys.client ? "CLIENT" : null;
    if (!role) return null;
    const id =
      "00000000-0000-4000-8000-00000000000" + (role === "ADMIN" ? 1 : 2);
    return db.profile.upsert({
      where: { id },
      create: { id, role },
      update: {},
    });
  }
  const user = (await auth!.auth.getUser(token)).data.user;
  if (!user) return null;
  return db.profile.upsert({
    where: { id: user.id },
    create: { id: user.id },
    update: {},
  });
}
