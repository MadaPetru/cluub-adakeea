import { config } from "dotenv";
import { resolve } from "path";
import { PrismaClient } from "@prisma/client";
import { createClient } from "@supabase/supabase-js";
import { randomBytes } from "crypto";

config({ path: resolve(__dirname, "../.env") });

const prisma = new PrismaClient();

function adminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Need NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY for seed");
  return createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } });
}

async function upsertAuthUser(email: string, password: string, meta: Record<string, string>) {
  const supabase = adminClient();
  const listed = await supabase.auth.admin.listUsers({ perPage: 200 });
  const existing = listed.data.users.find((u) => u.email?.toLowerCase() === email.toLowerCase());
  if (existing) {
    await supabase.auth.admin.updateUserById(existing.id, {
      password,
      email_confirm: true,
      user_metadata: meta,
    });
    return existing.id;
  }
  const { data, error } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: meta,
  });
  if (error || !data.user) throw error || new Error("createUser failed");
  return data.user.id;
}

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

  const userId = await upsertAuthUser("alex@adakeea.local", "adakeea123", {
    username: "alex",
    full_name: "Alex Client",
  });
  const adminId = await upsertAuthUser("admin@adakeea.local", "adakeea123", {
    username: "admin",
    full_name: "Admin Adakeea",
  });

  const user = await prisma.user.create({
    data: {
      id: userId,
      username: "alex",
      email: "alex@adakeea.local",
      name: "Alex Client",
      role: "USER",
      qrSecret: randomBytes(16).toString("hex"),
      points: 40,
      termsAcceptedAt: new Date(),
    },
  });

  await prisma.user.create({
    data: {
      id: adminId,
      username: "admin",
      email: "admin@adakeea.local",
      name: "Admin Adakeea",
      role: "ADMIN",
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

  await prisma.pointTransaction.create({
    data: {
      userId: user.id,
      delta: 40,
      reason: "Welcome bonus",
      saleAmount: 40,
      saleCurrency: "RON",
    },
  });

  console.log("Seeded Club Adakeea on Supabase:");
  console.log({
    user: { username: "alex", password: "adakeea123" },
    admin: { username: "admin", password: "adakeea123" },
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
