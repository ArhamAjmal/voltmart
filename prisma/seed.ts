import "dotenv/config";
import bcrypt from "bcryptjs";
import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, Prisma } from "../generated/prisma/client";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

const CATEGORIES = [
  { name: "Smartphones", slug: "smartphones", icon: "smartphone" },
  { name: "Laptops", slug: "laptops", icon: "laptop" },
  { name: "Audio", slug: "audio", icon: "headphones" },
  { name: "Gaming", slug: "gaming", icon: "gamepad-2" },
  { name: "Wearables", slug: "wearables", icon: "watch" },
  { name: "Cameras", slug: "cameras", icon: "camera" },
  { name: "Smart Home", slug: "smart-home", icon: "home" },
];

const BRANDS = [
  { name: "Voltify", slug: "voltify" },
  { name: "Nexora", slug: "nexora" },
  { name: "Helix", slug: "helix" },
  { name: "Arcane", slug: "arcane" },
  { name: "Lumen", slug: "lumen" },
  { name: "Pulsar", slug: "pulsar" },
];

interface SeedProduct {
  name: string;
  slug: string;
  description: string;
  price: number;
  comparePrice?: number;
  stock: number;
  badge?: string;
  featured?: boolean;
  rating?: number;
  reviewCount?: number;
  tags: string[];
  specs: Record<string, unknown>;
  category: string; // slug
  brand: string; // slug
  variants?: { type: string; value: string; hex?: string; stock: number }[];
}

const PRODUCTS: SeedProduct[] = [
  {
    name: "Voltify Pulse X",
    slug: "voltify-pulse-x",
    description:
      "A 6.7-inch OLED powerhouse with a Snapdragon-class chipset, 200MP triple camera and a vapor-cooled aluminum unibody. Built for creators who refuse to compromise.",
    price: 1199,
    comparePrice: 1399,
    stock: 38,
    badge: "Flagship",
    featured: true,
    rating: 4.8,
    reviewCount: 128,
    tags: ["flagship", "5g", "oled", "creator"],
    specs: {
      display: '6.7" LTPO OLED 120Hz',
      chip: "Voltify V9 (3nm)",
      camera: "200MP + 48MP + 12MP",
      battery: "5000mAh, 100W charge",
      weight: "198g",
    },
    category: "smartphones",
    brand: "voltify",
    variants: [
      { type: "color", value: "Obsidian", hex: "#0d0d16", stock: 14 },
      { type: "color", value: "Magenta Aura", hex: "#c026d3", stock: 14 },
      { type: "storage", value: "256GB", stock: 20 },
      { type: "storage", value: "512GB", stock: 18 },
    ],
  },
  {
    name: "Nexora Arc 14",
    slug: "nexora-arc-14",
    description:
      "Featherweight 14-inch ultrabook with a 3K mini-LED display and 18-hour battery life. Aerospace-grade chassis, silent dual-fan cooling, Thunderbolt 5.",
    price: 1599,
    comparePrice: 1799,
    stock: 22,
    badge: "Editor's Pick",
    featured: true,
    rating: 4.7,
    reviewCount: 86,
    tags: ["ultrabook", "creator", "thunderbolt"],
    specs: {
      display: '14" 3K mini-LED 120Hz',
      cpu: "Nexora N7 Pro (12c/16t)",
      gpu: "Integrated, 8 GPU cores",
      memory: "32GB LPDDR5X",
      weight: "1.21 kg",
    },
    category: "laptops",
    brand: "nexora",
    variants: [
      { type: "color", value: "Lunar Silver", hex: "#d1d5db", stock: 11 },
      { type: "color", value: "Cosmic Black", hex: "#0f172a", stock: 11 },
    ],
  },
  {
    name: "Helix Wave Pro",
    slug: "helix-wave-pro",
    description:
      "Wireless over-ear headphones with adaptive noise cancellation, 60-hour battery and spatial audio tuned by Grammy-winning engineers.",
    price: 349,
    comparePrice: 399,
    stock: 84,
    badge: "Best Seller",
    featured: true,
    rating: 4.9,
    reviewCount: 312,
    tags: ["wireless", "anc", "spatial"],
    specs: {
      driver: "40mm planar magnetic",
      anc: "Adaptive 12-mic array",
      battery: "60h ANC on",
      codecs: "LDAC, aptX Lossless",
      weight: "246g",
    },
    category: "audio",
    brand: "helix",
    variants: [
      { type: "color", value: "Eclipse", hex: "#080810", stock: 28 },
      { type: "color", value: "Ivory", hex: "#faf8ff", stock: 28 },
      { type: "color", value: "Cyan Pulse", hex: "#3cd7ff", stock: 28 },
    ],
  },
  {
    name: "Arcane Rift Keyboard",
    slug: "arcane-rift-keyboard",
    description:
      "75% mechanical board with hot-swappable optical switches, per-key RGB and a magnesium-aluminum frame. Built for competitive play.",
    price: 219,
    stock: 60,
    badge: "New",
    rating: 4.6,
    reviewCount: 44,
    tags: ["mechanical", "rgb", "gaming"],
    specs: {
      layout: "75%",
      switches: "Hot-swappable optical",
      polling: "8000Hz",
      keycaps: "Double-shot PBT",
    },
    category: "gaming",
    brand: "arcane",
  },
  {
    name: "Lumen Orbit Watch",
    slug: "lumen-orbit-watch",
    description:
      "AMOLED smartwatch with 14-day battery, dual-band GPS, ECG and a sapphire crystal face. Titanium case in three finishes.",
    price: 449,
    comparePrice: 499,
    stock: 51,
    featured: true,
    rating: 4.5,
    reviewCount: 92,
    tags: ["wearable", "fitness", "ecg"],
    specs: {
      display: '1.5" AMOLED, sapphire',
      battery: "14 days typical",
      gps: "Dual-band L1+L5",
      sensors: "HR, SpO2, ECG, Temp",
    },
    category: "wearables",
    brand: "lumen",
    variants: [
      { type: "color", value: "Titanium", hex: "#8a8a90", stock: 17 },
      { type: "color", value: "Graphite", hex: "#1f1f28", stock: 17 },
      { type: "color", value: "Champagne", hex: "#d4af7a", stock: 17 },
    ],
  },
  {
    name: "Pulsar Sigma Camera",
    slug: "pulsar-sigma-camera",
    description:
      "45MP full-frame mirrorless with 8K30 video, in-body 7-stop stabilization and a dedicated AI subject-tracking processor.",
    price: 2899,
    stock: 12,
    badge: "Pro",
    rating: 4.8,
    reviewCount: 28,
    tags: ["mirrorless", "fullframe", "8k"],
    specs: {
      sensor: "45MP BSI full-frame",
      stabilization: "7 stops IBIS",
      video: "8K30, 4K120 10-bit",
      mount: "Pulsar P-mount",
    },
    category: "cameras",
    brand: "pulsar",
  },
  {
    name: "Voltify Hub Mini",
    slug: "voltify-hub-mini",
    description:
      "Tiny Matter-ready smart-home hub. Controls 200+ devices, voice-agnostic, sub-1W idle. Looks like a polished glass pebble.",
    price: 129,
    stock: 140,
    badge: "Matter",
    rating: 4.4,
    reviewCount: 67,
    tags: ["smart-home", "matter", "zigbee"],
    specs: {
      protocols: "Matter, Thread, Zigbee 3.0, Wi-Fi 6E",
      idle: "<1W",
      dimensions: "60 × 60 × 22 mm",
    },
    category: "smart-home",
    brand: "voltify",
  },
  {
    name: "Helix Buds Air",
    slug: "helix-buds-air",
    description:
      "True wireless earbuds with hybrid ANC, 32h total battery and the smallest charging case in its class. Hi-Res Audio certified.",
    price: 179,
    comparePrice: 219,
    stock: 96,
    rating: 4.6,
    reviewCount: 188,
    tags: ["wireless", "earbuds", "hires"],
    specs: {
      driver: "10mm dual-coil",
      battery: "8h buds / 32h case",
      ip: "IP55 sweat & dust",
    },
    category: "audio",
    brand: "helix",
  },
];

async function main() {
  console.log("⚡ Seeding VoltStore database...");

  // 1. Admin user
  const adminEmail =
    process.env.SEED_ADMIN_EMAIL?.toLowerCase() ?? "admin@voltstore.local";
  const adminPassword =
    process.env.SEED_ADMIN_PASSWORD ?? "VoltAdmin!2026";

  const adminHash = await bcrypt.hash(adminPassword, 12);
  await prisma.user.upsert({
    where: { email: adminEmail },
    update: { role: "ADMIN", isVerified: true },
    create: {
      firstName: "Volt",
      lastName: "Admin",
      email: adminEmail,
      password: adminHash,
      role: "ADMIN",
      isVerified: true,
    },
  });
  console.log(`  • admin user: ${adminEmail}`);

  // 2. Categories
  for (const c of CATEGORIES) {
    await prisma.category.upsert({
      where: { slug: c.slug },
      update: c,
      create: c,
    });
  }
  console.log(`  • categories: ${CATEGORIES.length}`);

  // 3. Brands
  for (const b of BRANDS) {
    await prisma.brand.upsert({
      where: { slug: b.slug },
      update: b,
      create: b,
    });
  }
  console.log(`  • brands: ${BRANDS.length}`);

  // 4. Products
  for (const p of PRODUCTS) {
    const category = await prisma.category.findUniqueOrThrow({
      where: { slug: p.category },
    });
    const brand = await prisma.brand.findUniqueOrThrow({
      where: { slug: p.brand },
    });

    const { variants, category: _c, brand: _b, specs, ...productData } = p;
    void _c;
    void _b;

    const baseData = {
      ...productData,
      specs: specs as Prisma.InputJsonValue,
      categoryId: category.id,
      brandId: brand.id,
    };

    await prisma.product.upsert({
      where: { slug: p.slug },
      update: baseData,
      create: {
        ...baseData,
        variants: variants?.length ? { create: variants } : undefined,
      },
    });
  }
  console.log(`  • products: ${PRODUCTS.length}`);

  console.log("✓ Seed complete.");
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
