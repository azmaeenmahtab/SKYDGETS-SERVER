/**
 * seeds a handful of sample published products into the 'products' collection.
 * Run: npx tsx scripts/seed-products.ts
 */
import "dotenv/config";
import { MongoClient, ObjectId } from "mongodb";

const uri = process.env.MONGODB_URI;
if (!uri) { console.error("MONGODB_URI not set"); process.exit(1); }

const client = new MongoClient(uri);

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const SAMPLE_PRODUCTS = [
  {
    title: "iPhone 14 Pro 256GB Space Black",
    shortDescription: "Near-mint condition, battery health 96%. Full box included.",
    description: "Selling my iPhone 14 Pro 256GB in Space Black. Used for only 6 months, always in a case with screen protector. Battery health is at 96%. Comes with original box, charger, and cable. No scratches, no dents.\n\nHighlights:\n- 48MP main camera\n- Dynamic Island\n- 256GB storage\n- iOS 17 (latest)",
    categorySlug: "smartphones",
    brand: "Apple",
    price: 8500000, // 85,000 BDT in poisha
    compareAtPrice: 9500000,
    condition: "like_new",
    attributes: {
      brand: "Apple",
      model: "iPhone 14 Pro",
      storage_gb: 256,
      ram_gb: 6,
      condition_grade: "like_new",
      color: "Space Black",
      battery_health_pct: 96,
    },
    images: [
      { url: "https://images.unsplash.com/photo-1663499482523-1c0c1bae4ce1?w=800&auto=format&fit=crop", alt: "iPhone 14 Pro front", isPrimary: true, order: 0 },
      { url: "https://images.unsplash.com/photo-1670272505340-d906d8d77d03?w=800&auto=format&fit=crop", alt: "iPhone 14 Pro back", isPrimary: false, order: 1 },
    ],
    stock: 1,
    status: "published",
  },
  {
    title: "Samsung Galaxy S23 Ultra 512GB Phantom Black",
    shortDescription: "Excellent condition with original S-Pen. 100W super-fast charger included.",
    description: "Samsung Galaxy S23 Ultra 512GB in Phantom Black. Purchased 8 months ago, always screen protected. Battery at 91%.\n\nFeatures:\n- 200MP main sensor\n- Built-in S-Pen\n- 12GB RAM\n- 5000 mAh battery",
    categorySlug: "smartphones",
    brand: "Samsung",
    price: 7800000, // 78,000 BDT in poisha
    condition: "good",
    attributes: {
      brand: "Samsung",
      model: "Galaxy S23 Ultra",
      storage_gb: 512,
      ram_gb: 12,
      condition_grade: "good",
      color: "Phantom Black",
      battery_health_pct: 91,
    },
    images: [
      { url: "https://images.unsplash.com/photo-1678911820864-e5a3f0b5e121?w=800&auto=format&fit=crop", alt: "Samsung Galaxy S23 Ultra", isPrimary: true, order: 0 },
    ],
    stock: 1,
    status: "published",
  },
  {
    title: "Dell UltraSharp U2722D 27-inch 4K Monitor",
    shortDescription: "IPS panel, USB-C 90W, perfect for design work. Minor stand wear.",
    description: "Dell UltraSharp U2722D 27\" 4K IPS Monitor. Used in a home office for 18 months. Panel is in excellent condition — no dead pixels, no backlight bleed. Stand has minor surface wear.\n\nSpecs:\n- 3840x2160 (4K) resolution\n- IPS panel\n- USB-C 90W power delivery\n- 60Hz refresh rate\n- HDR400 certified",
    categorySlug: "monitors",
    brand: "Dell",
    price: 3200000, // 32,000 BDT in poisha
    compareAtPrice: 4500000,
    condition: "good",
    attributes: {
      brand: "Dell",
      screen_size_inch: 27,
      resolution: "4K",
      refresh_rate_hz: 60,
      panel_type: "IPS",
      condition_grade: "good",
    },
    images: [
      { url: "https://images.unsplash.com/photo-1527443224154-c4a573d5c4b8?w=800&auto=format&fit=crop", alt: "Dell monitor", isPrimary: true, order: 0 },
    ],
    stock: 1,
    status: "published",
  },
  {
    title: "Logitech MX Master 3 Wireless Mouse",
    shortDescription: "Barely used, all original packaging. Includes charging cable.",
    description: "Logitech MX Master 3 wireless mouse. Only used for 3 weeks before switching to a trackball. In perfect working order. Charging cable and original box included.",
    categorySlug: "peripherals",
    brand: "Logitech",
    price: 480000, // 4,800 BDT in poisha
    condition: "like_new",
    attributes: {
      brand: "Logitech",
      type: "mouse",
      connectivity: "wireless",
      condition_grade: "like_new",
    },
    images: [
      { url: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=800&auto=format&fit=crop", alt: "Logitech MX Master 3", isPrimary: true, order: 0 },
    ],
    stock: 2,
    status: "published",
  },
  {
    title: "iPad Air 5th Gen 256GB Wi-Fi Blue",
    shortDescription: "Excellent condition, Apple Pencil 2 compatible. Smart folio case included.",
    description: "iPad Air 5th Gen (M1 chip) 256GB in Blue. Used for college for one semester. No scratches. Smart Folio case included (worth 3500 BDT extra).\n\nFeatures:\n- M1 chip\n- 10.9\" Liquid Retina Display\n- USB-C\n- Apple Pencil 2 compatible",
    categorySlug: "tablets",
    brand: "Apple",
    price: 5800000, // 58,000 BDT in poisha
    condition: "good",
    attributes: {
      brand: "Apple",
      model: "iPad Air 5th Gen",
      storage_gb: 256,
      screen_size_inch: 10.9,
      condition_grade: "good",
      color: "Blue",
    },
    images: [
      { url: "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=800&auto=format&fit=crop", alt: "iPad Air", isPrimary: true, order: 0 },
    ],
    stock: 1,
    status: "published",
  },
];

async function seed() {
  await client.connect();
  const db = client.db("skydgets");
  const products = db.collection("products");
  const categories = db.collection("categories");

  console.log("Seeding sample products...");

  for (const p of SAMPLE_PRODUCTS) {
    const existing = await products.findOne({ title: p.title });
    if (existing) {
      console.log(`  SKIP (already exists): ${p.title}`);
      continue;
    }

    const category = await categories.findOne({ slug: p.categorySlug });
    if (!category) {
      console.error(`  ERROR: category '${p.categorySlug}' not found. Run seed-categories first.`);
      continue;
    }

    const { categorySlug, ...rest } = p;
    const slug = slugify(p.title);

    await products.insertOne({
      ...rest,
      slug,
      categoryId: category._id,
      categoryPath: category.path,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    console.log(`  ✅ Inserted: ${p.title}`);
  }

  console.log("\nDone! Products seeded.");
  await client.close();
}

seed().catch(err => { console.error(err); process.exit(1); });
