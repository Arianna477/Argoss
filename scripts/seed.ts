import { db, local } from "../apps/api/src/db";
if (!local) throw Error("Solo base local");
await db.$transaction(async (tx) => {
  await tx.package.updateMany({
    where: {
      OR: [
        {
          id: "10000000-0000-4000-8000-000000000001",
          title: "Retrato esencial",
          cents: 3500,
        },
        {
          id: "10000000-0000-4000-8000-000000000002",
          title: "En familia",
          cents: 7500,
        },
        {
          id: "10000000-0000-4000-8000-000000000003",
          title: "Celebraciones",
          cents: 16000,
        },
      ],
    },
    data: { active: false },
  });
  for (const [i, title, description, cents] of [
    [4, "Combo de 10 fotos", "10 fotos impresas y digitales", 4000],
    [5, "Foto individual", "Precio por cada fotografía", 500],
  ] as const) {
    const id = "10000000-0000-4000-8000-00000000000" + i;
    await tx.package.upsert({
      where: { id },
      update: {},
      create: { id, title, description, cents },
    });
  }
});
await db.$disconnect();
