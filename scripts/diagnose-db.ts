import "dotenv/config";
import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;
if (!uri) { console.error("MONGODB_URI not set"); process.exit(1); }

const client = new MongoClient(uri);

async function diagnose() {
  await client.connect();
  const db = client.db("skydgets");

  const collections = await db.listCollections().toArray();
  console.log("\n=== Collections in 'skydgets' db ===");
  collections.forEach(c => console.log(" -", c.name));

  const categoryCount = await db.collection("categories").countDocuments();
  const productCount  = await db.collection("products").countDocuments();
  console.log(`\nCategories: ${categoryCount}`);
  console.log(`Products  : ${productCount}`);

  if (productCount > 0) {
    const sample = await db.collection("products").findOne({}, { projection: { title: 1, status: 1, slug: 1 } });
    console.log("\nSample product:", JSON.stringify(sample, null, 2));

    const byStatus = await db.collection("products").aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } }
    ]).toArray();
    console.log("\nProducts by status:", JSON.stringify(byStatus, null, 2));
  }

  await client.close();
}

diagnose().catch(err => { console.error(err); process.exit(1); });
