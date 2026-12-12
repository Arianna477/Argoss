import express, { type ErrorRequestHandler } from "express";
import { z } from "zod";
import helmet from "helmet";
import cors from "cors";
import { rateLimit } from "express-rate-limit";
import multer from "multer";
import pino from "pino";
import { identity } from "./auth";
import { db, local } from "./db";
import { content, product } from "../../../packages/shared";
import { save } from "./photos";
export const app = express();
const log = pino();
const api = express.Router();
const origin = z.url().parse(process.env.APP_URL);
app.use(
  helmet(),
  cors({ origin }),
  rateLimit({
    windowMs: 60000,
    limit: 120,
    message: { error: "Demasiadas solicitudes" },
  }),
  express.json({ limit: "20kb" }),
);
app.use("/api/v1", api);
api.get("/health", (_req, res) => {
  res.json({ ok: true, local });
});
for (const path of ["packages", "publications"]) {
  api.get("/" + path, async (req, res) => {
    const page = z.coerce
      .number()
      .int()
      .min(1)
      .max(1000)
      .default(1)
      .parse(req.query.page);
    const where = {
      active: true,
      title: { contains: z.string().max(90).default("").parse(req.query.q) },
    };
    const opts = {
      where,
      skip: (page - 1) * 20,
      take: 20,
      orderBy: { id: "asc" as const },
    };
    res.json(
      path === "packages"
        ? await db.package.findMany(opts)
        : await db.publication.findMany(opts),
    );
  });
}
api.use(async (req, res, next) => {
  const user = await identity(
    req.headers.authorization?.match(/^Bearer (.+)$/)?.[1] ?? "",
  );
  if (!user) return res.status(401).json({ error: "Acceso requerido" });
  res.locals.user = user;
  next();
});
api.get("/me", (_req, res) => {
  res.json(res.locals.user);
});
api.get("/orders", async (_req, res) => {
  res.json(
    await db.order.findMany({
      where: { profileId: res.locals.user.id },
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
  );
});
api.post("/orders", async (req, res) => {
  const { packageId } = z.strictObject({ packageId: z.uuid() }).parse(req.body);
  const row = await db.$transaction(async (tx) => {
    const item = await tx.package.findUniqueOrThrow({
      where: { id: packageId, active: true },
    });
    return tx.order.create({
      data: {
        packageId,
        profileId: res.locals.user.id,
        cents: item.cents,
        title: item.title,
      },
    });
  });
  res.status(201).json(row);
});
if (local && process.env.PAYMENT_MODE === "simulation")
  api.post("/orders/:id/simulate", async (req, res) => {
    res.json(
      await db.order.update({
        where: {
          id: z.uuid().parse(req.params.id),
          profileId: res.locals.user.id,
        },
        data: { status: "SIMULATED" },
      }),
    );
  });
api.use("/admin", (_req, res, next) => {
  if (res.locals.user.role !== "ADMIN")
    return res.status(403).json({ error: "Acceso denegado" });
  next();
});
if (local)
  api.post(
    "/admin/photographs",
    multer({ limits: { fileSize: 10000000, files: 1, fields: 0 } }).single(
      "photo",
    ),
    async (req, res) => {
      if (!req.file) return res.status(400).json({ error: "Falta foto" });
      try {
        res.status(201).json({ id: await save(req.file.buffer) });
      } catch {
        res.status(422).json({ error: "No se pudo procesar la imagen" });
      }
    },
  );
for (const path of ["packages", "publications"]) {
  api.all("/admin/" + path + "{/:id}", async (req, res) => {
    const id = z.uuid().optional().parse(req.params.id);
    const action = req.method;
    if (!(id ? ["PATCH", "DELETE"] : ["POST"]).includes(action))
      return res.sendStatus(405);
    const record = await db.$transaction(async (tx) => {
      const fields =
        action === "DELETE"
          ? { active: false }
          : content.parse(
              path === "packages"
                ? (({ title, description }) => ({ title, description }))(
                    product.parse(req.body),
                  )
                : req.body,
            );
      const row =
        path === "packages"
          ? id
            ? await tx.package.update({
                where: { id, active: true },
                data: action === "DELETE" ? fields : product.parse(req.body),
              })
            : await tx.package.create({ data: product.parse(req.body) })
          : id
            ? await tx.publication.update({
                where: { id, active: true },
                data: fields,
              })
            : await tx.publication.create({ data: content.parse(req.body) });
      await tx.audit.create({
        data: {
          actor: res.locals.user.id,
          action: action + " " + path,
          target: row.id,
        },
      });
      return row;
    });
    res.status(id ? 200 : 201).json(record);
  });
}
const errors: ErrorRequestHandler = (err, _req, res, _next) => {
  if (res.headersSent) return _next(err);
  const code =
    err instanceof z.ZodError ||
    err instanceof multer.MulterError ||
    err.status === 400
      ? 400
      : err.code === "P2025"
        ? 404
        : err.status === 413
          ? 413
          : 500;
  log.warn({ code }, "Solicitud fallida");
  res.status(code).json({
    error:
      code === 400
        ? "Revisa los campos"
        : code === 404
          ? "Registro inexistente"
          : "No se pudo procesar la solicitud",
  });
};
app.use(errors);
