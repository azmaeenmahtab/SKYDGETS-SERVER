import "dotenv/config";
import { MongoClient, ObjectId } from "mongodb";
import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { randomUUID } from "crypto";
// Note: we instantiate better-auth here just to use its built-in password hashing and DB adapter to insert correctly.

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error("MONGODB_URI is not set in .env");
  process.exit(1);
}

const client = new MongoClient(uri);

async function seed() {
  try {
    await client.connect();
    const db = client.db('skydgets');
    
    // We create a temporary auth instance to leverage its API for creating a user
    // This ensures we get the exact same password hash and account schema Better Auth expects.
    const betterAuthInstance = betterAuth({
      database: mongodbAdapter(db),
      secret: process.env.BETTER_AUTH_SECRET,
      baseURL: process.env.BETTER_AUTH_URL || "http://localhost:3000",
      emailAndPassword: {
        enabled: true,
      },
      user: {
        additionalFields: {
          role: {
            type: "string",
            required: false,
            defaultValue: "customer",
          },
        },
      },
    });

    const email = "demo@skydgets.com";
    const password = "password123";
    const name = "Demo User";

    const usersCollection = db.collection("user");
    const existingUser = await usersCollection.findOne({ email });

    if (existingUser) {
      console.log(`User ${email} already exists.`);
      process.exit(0);
    }

    console.log(`Seeding demo user ${email}...`);

    // We can use the Better Auth server API to create the user directly
    const api = betterAuthInstance.api;
    
    // Since we don't have a Request object, we can use the backend internal API or just hash manually.
    // Let's just use the internal password hash method if possible.
    // The easiest way is to use the auth instance's context or just write it directly.
    
    // Instead of using undocumented internal APIs, we can create the hash directly.
    // Better auth uses standard PBKDF2 or scrypt, but let's just use its own `signUp` if we can mock a request?
    // Actually, better-auth doesn't expose `hashPassword` directly. 
    // Wait, `better-auth` v1.6 exports `hashPassword` from `better-auth/crypto` or we can just use `bcrypt` and configure betterAuth to use bcrypt!
    // But the prompt says "compatible with Better Auth's hashing". The frontend uses default hashing.
    // Let's just create a Request and pass it to better-auth's handler!

    const req = new Request("http://localhost:3000/api/auth/sign-up/email", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email,
        password,
        name,
      }),
    });

    const res = await betterAuthInstance.handler(req);
    const data = await res.json();
    
    if (res.ok) {
      console.log("Demo user seeded successfully via Better Auth handler.");
      // Ensure role is customer
      await usersCollection.updateOne(
        { email },
        { $set: { role: "customer" } }
      );
    } else {
      console.error("Failed to seed demo user:", data);
    }

  } catch (error) {
    console.error("Error seeding demo user:", error);
  } finally {
    await client.close();
  }
}

seed();
