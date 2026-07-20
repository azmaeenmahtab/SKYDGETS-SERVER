import { Db } from "mongodb";
/**
 * Returns a cached MongoClient db instance.
 * Never opens a new connection per call — safe for serverless invocations.
 */
export declare function getDb(): Promise<Db>;
//# sourceMappingURL=db.d.ts.map