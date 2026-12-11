import { config } from "dotenv";
import { resolve } from "path";
import { PrismaClient } from "@prisma/client";
config({ path: resolve(__dirname, "../.env") });

const prisma = new PrismaClient();

async function main() {
  await prisma.redemption.deleteMany();
  await prisma.pointTransaction.deleteMany();
  await prisma.menuItem.deleteMany();
  await prisma.dailyMenu.deleteMany();
  await prisma.reward.deleteMany();
  await prisma.contactMessage.deleteMany();
  await prisma.socialShareLog.deleteMany();
  await prisma.socialConnection.deleteMany();
  await prisma.user.deleteMany();
  await prisma.restaurantSettings.deleteMany();

  await prisma.restaurantSettings.create({
    data: {
      id: 1,
      name: "Adakeea Grill",
      tagline: "Club Adakeea",
      address: "DN76 4, Hidișelu de Jos, Bihor",
      phone: "+40 700 000 000",
      whatsapp: "+40700000000",
      email: "hello@adakeea.ro",
      hours: "Luni–Duminică 12:00–23:00",
      mapLat: 46.940421,
      mapLng: 22.03521,
      mapEmbedUrl:
        "https://www.openstreetmap.org/export/embed.html?bbox=22.01521%2C46.930421%2C22.05521%2C46.950421&layer=mapnik&marker=46.940421%2C22.03521",
      pointsPerRon: 1,
      minBillForPoints: 0,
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
          { name: "Supă cremă de dovleac", description: "Cu semințe prăjite", price: 22, sortOrder: 0 },
          { name: "Piept de pui la grill", description: "Cu legume de sezon", price: 42, sortOrder: 1 },
          { name: "Salată de sezon", price: 26, sortOrder: 2 },
          { name: "Papanași cu smântână", price: 24, sortOrder: 3 },
        ],
      },
    },
  });

  await prisma.reward.createMany({
    data: [
      { title: "Desert din casă", description: "Un desert la alegere din oferta zilei", pointsCost: 80 },
      { title: "10% reducere", description: "Reducere 10% la nota de plată (max 50 RON)", pointsCost: 120 },
      { title: "Cafea", description: "O cafea espresso sau americano", pointsCost: 50 },
    ],
  });

  console.log("Seeded Club Adakeea (settings, menus, rewards). No demo users.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
