import { config } from "dotenv";
import { resolve } from "path";
import { PrismaClient } from "@prisma/client";
config({ path: resolve(__dirname, "../.env") });

const prisma = new PrismaClient();

async function main() {
  await prisma.redemption.deleteMany();
  await prisma.pointTransaction.deleteMany();
  await prisma.menuItem.deleteMany();
  await prisma.menuCourse.deleteMany();
  await prisma.dailyMenu.deleteMany();
  await prisma.reward.deleteMany();
  await prisma.contactMessage.deleteMany();
  await prisma.socialShareLog.deleteMany();
  await prisma.socialConnection.deleteMany();
  await prisma.user.deleteMany();
  await prisma.roleEntitlement.deleteMany();
  await prisma.restaurantSettings.deleteMany();

  await prisma.restaurantSettings.create({
    data: {
      id: 1,
      name: "Adakeea Grill",
      tagline: "Club Adakeea",
      address: "DN76 4, Hidișelu de Jos, Bihor",
      phone: "+40 700 000 000",
      whatsapp: "+40700000000",
      email: "hello@adakeea.digitalexplorer.ro",
      hours: "Luni–Duminică 12:00–23:00",
      mapLat: 46.940421,
      mapLng: 22.03521,
      mapEmbedUrl:
        "https://www.openstreetmap.org/export/embed.html?bbox=22.01521%2C46.930421%2C22.05521%2C46.950421&layer=mapnik&marker=46.940421%2C22.03521",
      pointsPerRon: 1,
      minBillForPoints: 0,
      publicMenuHistoryLimit: 3,
    },
  });

  const { DEFAULT_ROLE_ENTITLEMENTS, APP_ROLES } = await import("../src/lib/rbac/catalog");
  await prisma.roleEntitlement.createMany({
    data: APP_ROLES.flatMap((role) =>
      DEFAULT_ROLE_ENTITLEMENTS[role].map((entitlementId) => ({ roleId: role, entitlementId })),
    ),
  });

  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);

  const menuYesterday = await prisma.dailyMenu.create({
    data: {
      title: "Meniul zilei — ieri",
      body: "Variantă din istoric",
      menuDate: yesterday,
      menuPrice: 55,
      published: true,
    },
  });
  const yCourse1 = await prisma.menuCourse.create({
    data: { dailyMenuId: menuYesterday.id, title: "Felul 1", sortOrder: 0 },
  });
  const yCourse2 = await prisma.menuCourse.create({
    data: { dailyMenuId: menuYesterday.id, title: "Felul 2", sortOrder: 1 },
  });
  await prisma.menuItem.createMany({
    data: [
      { dailyMenuId: menuYesterday.id, courseId: yCourse1.id, name: "Ciorbă de burtă", description: "Cu smântână", price: null, sortOrder: 0 },
      { dailyMenuId: menuYesterday.id, courseId: yCourse2.id, name: "Mici cu muștar", price: null, sortOrder: 0 },
      { dailyMenuId: menuYesterday.id, courseId: yCourse2.id, name: "Papanași", price: null, sortOrder: 1 },
    ],
  });

  const menuToday = await prisma.dailyMenu.create({
    data: {
      title: "Meniul zilei",
      body: "Proaspăt de la grill",
      menuDate: new Date(),
      menuPrice: 58,
      published: true,
    },
  });
  const tCourse1 = await prisma.menuCourse.create({
    data: { dailyMenuId: menuToday.id, title: "Felul 1", sortOrder: 0 },
  });
  const tCourse2 = await prisma.menuCourse.create({
    data: { dailyMenuId: menuToday.id, title: "Felul 2", sortOrder: 1 },
  });
  const tCourse3 = await prisma.menuCourse.create({
    data: { dailyMenuId: menuToday.id, title: "Desert", sortOrder: 2 },
  });
  await prisma.menuItem.createMany({
    data: [
      { dailyMenuId: menuToday.id, courseId: tCourse1.id, name: "Supă cremă de dovleac", description: "Cu semințe prăjite", price: null, sortOrder: 0 },
      { dailyMenuId: menuToday.id, courseId: tCourse2.id, name: "Piept de pui la grill", description: "Cu legume de sezon", price: null, sortOrder: 0 },
      { dailyMenuId: menuToday.id, courseId: tCourse2.id, name: "Salată de sezon", price: null, sortOrder: 1 },
      { dailyMenuId: menuToday.id, courseId: tCourse3.id, name: "Papanași cu smântână", price: null, sortOrder: 0 },
    ],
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
