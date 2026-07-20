import "dotenv/config";
import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;
if (!uri) { console.error("MONGODB_URI not set"); process.exit(1); }

const client = new MongoClient(uri);

async function check() {
  await client.connect();
  const db = client.db("skydgets");

  const users = await db.collection("user").find({}).project({ email: 1, role: 1, name: 1 }).toArray();
  console.log("\n=== Users ===");
  users.forEach(u => console.log(` - ${u.email} | role: ${u.role ?? "NOT SET"} | name: ${u.name}`));

  // Check what the JWT plugin uses — the 'role' field in the JWT comes from the user record
  // Better Auth JWT plugin defaults to including role if configured in user.additionalFields
  await client.close();
}

check().catch(err => { console.error(err); process.exit(1); });
