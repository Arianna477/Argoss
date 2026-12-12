import "dotenv/config";
import { auth, drive } from "@googleapis/drive";
import { createServer } from "node:http";
import { randomBytes } from "node:crypto";
const {
  GOOGLE_CLIENT_ID: id,
  GOOGLE_CLIENT_SECRET: secret,
  GOOGLE_REDIRECT_URI: uri,
} = process.env;
if (!id || !secret || uri !== "http://127.0.0.1:3000/api/v1/google/callback")
  throw Error(
    "Revisa GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET y GOOGLE_REDIRECT_URI",
  );
const oauth = new auth.OAuth2(id, secret, uri);
const state = randomBytes(32).toString("hex");
const server = createServer(async (req, res) => {
  const url = new URL(req.url!, uri);
  res.setHeader("Cache-Control", "no-store");
  if (
    url.pathname !== new URL(uri).pathname ||
    url.searchParams.get("state") !== state ||
    !url.searchParams.get("code")
  ) {
    res.writeHead(400).end("Solicitud inválida o cancelada");
    return;
  }
  server.close();
  try {
    oauth.setCredentials(
      (await oauth.getToken(url.searchParams.get("code")!)).tokens,
    );
    await drive({ version: "v3", auth: oauth }).about.get({
      fields: "storageQuota",
    });
    res.end("Drive conectado. No se han modificado archivos.");
    console.log("Google Drive respondió correctamente.");
  } catch {
    res.writeHead(502).end("Revisa la configuración OAuth de Google.");
  }
}).listen(3000, "127.0.0.1", () =>
  console.log(
    "Abre en tu navegador:",
    oauth.generateAuthUrl({
      scope: ["https://www.googleapis.com/auth/drive.file"],
      state,
      access_type: "online",
    }),
  ),
);
setTimeout(() => server.close(), 300000).unref();
