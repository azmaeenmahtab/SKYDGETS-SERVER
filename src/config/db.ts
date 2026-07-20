import { MongoClient, Db } from "mongodb";
import { env } from "./env.js";
import { ensureIndexes } from "./ensure-indexes.js";

let client: MongoClient | null = null;

/**
 * Returns a cached MongoClient db instance.
 * Never opens a new connection per call — safe for serverless invocations.
 */
export async function getDb(): Promise<Db> {
  if (env.MONGODB_URI.startsWith("mock://")) {
    console.warn("⚠️ Using Mock MongoDB database connection!");
    return {
      databaseName: "mock-db",
      collection: () => ({
        find: () => ({ toArray: async () => [] }),
        findOne: async () => null,
        insertOne: async () => ({ acknowledged: true }),
        updateOne: async () => ({ acknowledged: true }),
        deleteOne: async () => ({ acknowledged: true }),
      })
    } as unknown as Db;
  }
  if (client) return client.db('skydgets');
  client = new MongoClient(env.MONGODB_URI);
  await client.connect();
  const db = client.db('skydgets');
  // Call ensureIndexes asynchronously to avoid blocking connection
  ensureIndexes(db).catch(err => console.error("Index initialization failed:", err));
  return db;
}
