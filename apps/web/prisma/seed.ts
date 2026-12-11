import { PrismaClient } from "@prisma/client";
import { hash } from "bcryptjs";
import { randomBytes } from "crypto";

const prisma = new PrismaClient();

async function main() {
  await prisma.redemption.deleteMany();
  await prisma.pointTransaction.deleteMany();
  await prisma.menuItem.deleteMany();
  await prisma.dailyMenu.deleteMany();
  await prisma.reward.deleteMany();
  await prisma.contactMessage.deleteMany();
  await prisma.session.deleteMany();
  await prisma.account.deleteMany();
  await prisma.user.deleteMany();
  await prisma.restaurantSettings.deleteMany();

  await prisma.restaurantSettings.create({
    data: {
      id: 1,
      name: "Adakeea Grill",
      tagline: "Club Adakeea",
      address: "Str. Exemplu 12, București",
      phone: "+40 700 000 000",
      whatsapp: "+40700000000",
      email: "hello@adakeea.ro",
      hours: "Luni–Duminică 12:00–23:00",
      mapLat: 44.4268,
      mapLng: 26.1025,
      mapEmbedUrl:
        "https://www.openstreetmap.org/export/embed.html?bbox=26.09%2C44.42%2C26.12%2C44.43&layer=mapnik&marker=44.4268%2C26.1025",
      pointsPerRon: 1,
      minBillForPoints: 0,
    },
  });

  const passwordHash = await hash("adakeea123", 10);

  const user = await prisma.user.create({
    data: {
      username: "alex",
      email: "alex@adakeea.local",
      name: "Alex Client",
      role: "USER",
      passwordHash,
      qrSecret: randomBytes(16).toString("hex"),
      points: 40,
      termsAcceptedAt: new Date(),
    },
  });

  const admin = await prisma.user.create({
    data: {
      username: "admin",
      email: "admin@adakeea.local",
      name: "Admin Adakeea",
      role: "ADMIN",
      passwordHash,
      qrSecret: randomBytes(16).toString("hex"),
      points: 0,
      termsAcceptedAt: new Date(),
    },
  });

  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);

  await prisma.dailyMenu.create({
    data: {
      title: "Meniul zilei — ieri",
      body: "Variantă din istoric",
      menuDate: yesterday,
      published: true,
      items: {
        create: [
          { name: "Ciorbă de burtă", description: "Cu smântână", price: 28, sortOrder: 0 },
          { name: "Mici cu muștar", price: 32, sortOrder: 1 },
          { name: "Papanași", price: 24, sortOrder: 2 },
        ],
      },
    },
  });

  await prisma.dailyMenu.create({
    data: {
      title: "Meniul zilei",
      body: "Proaspăt de la grill",
      menuDate: new Date(),
      published: true,
      items: {
        create: [
          {
            name: "Supă cremă de dovleac",
            description: "Cu semințe prăjite",
            price: 22,
            sortOrder: 0,
          },
          {
            name: "Piept de pui la grill",
            description: "Cu legume de sezon",
            price: 42,
            sortOrder: 1,
          },
          { name: "Salată de sezon", price: 26, sortOrder: 2 },
          { name: "Papanași cu smântână", price: 24, sortOrder: 3 },
        ],
      },
    },
  });

  await prisma.reward.createMany({
    data: [
      {
        title: "Desert din casă",
        description: "Un desert la alegere din oferta zilei",
        pointsCost: 80,
      },
      {
        title: "10% reducere",
        description: "Reducere 10% la nota de plată (max 50 RON)",
        pointsCost: 120,
      },
      {
        title: "Cafea",
        description: "O cafea espresso sau americano",
        pointsCost: 50,
      },
    ],
  });

  await prisma.pointTransaction.create({
    data: {
      userId: user.id,
      delta: 40,
      reason: "Welcome bonus",
      saleAmount: 40,
      saleCurrency: "RON",
    },
  });

  console.log("Seeded Club Adakeea:");
  console.log({
    user: { username: user.username, password: "adakeea123" },
    admin: { username: admin.username, password: "adakeea123" },
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
