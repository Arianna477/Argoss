import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
test("gestión, aislamiento y pedido local", async ({ request }) => {
  const api = "/api/v1/";
  expect((await (await request.get(api + "health")).json()).local).toBe(true);
  const keys = JSON.parse(readFileSync(".local/accounts.json", "utf8"));
  const admin = { Authorization: "Bearer " + keys.admin };
  const client = { Authorization: "Bearer " + keys.client };
  for (const path of ["publications", "packages"]) {
    const route = api + "admin/" + path;
    const data = {
      title: "Prueba local",
      description: "Sin valor comercial",
      ...(path === "packages" ? { cents: 500 } : {}),
    };
    expect(
      (await request.post(route, { headers: client, data })).status(),
    ).toBe(403);
    const result = await request.post(route, { headers: admin, data });
    expect(result.status()).toBe(201);
    const { id } = await result.json();
    try {
      expect(
        (
          await request.patch(route + "/" + id, {
            headers: admin,
            data: { ...data, title: "Prueba editada" },
          })
        ).status(),
      ).toBe(200);
      if (path === "packages") {
        const order = await request.post(api + "orders", {
          headers: client,
          data: { packageId: id },
        });
        expect(order.status()).toBe(201);
        const row = await order.json();
        expect(row.cents).toBe(500);
        expect(row.status).toBe("PENDING");
        expect(
          (
            await (await request.get(api + "orders", { headers: admin })).json()
          ).some((o: { id: string }) => o.id === row.id),
        ).toBe(false);
      }
    } finally {
      expect(
        (await request.delete(route + "/" + id, { headers: admin })).status(),
      ).toBe(200);
    }
  }
});
