import { test, expect, vi } from "vitest";
import request from "supertest";
import sharp from "sharp";
import { preview } from "../../apps/api/src/photos";
vi.mock("../../apps/api/src/auth", () => ({
  identity: async (token: string) =>
    token === "client" ? { role: "CLIENT" } : null,
}));
import { app } from "../../apps/api/src/app";
test("sin acceso", () => request(app).post("/api/v1/orders").expect(401));
test("cliente sin permisos", () =>
  request(app)
    .post("/api/v1/admin/packages")
    .set("Authorization", "Bearer client")
    .expect(403));
test("precio manipulado", () =>
  request(app)
    .post("/api/v1/orders")
    .set("Authorization", "Bearer client")
    .send({ packageId: crypto.randomUUID(), cents: 1 })
    .expect(400));
test("derivado WebP con marca y sin EXIF", async () => {
  const data = await sharp({
    create: { width: 1600, height: 900, channels: 3, background: "black" },
  })
    .withMetadata()
    .jpeg()
    .toBuffer();
  const result = sharp(await preview(data));
  expect(await result.metadata()).toMatchObject({
    width: 1200,
    format: "webp",
  });
  expect((await result.metadata()).exif).toBeUndefined();
  expect((await result.stats()).channels[0].max).toBeGreaterThan(0);
});
test("formato inválido", async () => {
  await expect(preview(Buffer.from("bad"))).rejects.toThrow();
});
