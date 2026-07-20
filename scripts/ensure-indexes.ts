import "dotenv/config";
import { MongoClient } from "mongodb";
import { ensureIndexes } from "../src/config/ensure-indexes.js";

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error("MONGODB_URI is not set in .env");
  process.exit(1);
}

const client = new MongoClient(uri);

async function run() {
  try {
    await client.connect();
    const db = client.db("skydgets");
    await ensureIndexes(db);
    console.log("Indexes check complete.");
  } catch (error) {
    console.error("Error creating indexes:", error);
  } finally {
    await client.close();
  }
}

run();
