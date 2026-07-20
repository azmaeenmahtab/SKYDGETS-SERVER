import "dotenv/config";
import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;
if (!uri) throw new Error("MONGODB_URI not set");

const client = new MongoClient(uri);
await client.connect();
const db = client.db("skydgets");
const result = await db.collection("jwks").deleteMany({});
console.log(`Deleted ${result.deletedCount} JWKS document(s). Better Auth will regenerate them with the correct secret on next startup.`);
await client.close();
