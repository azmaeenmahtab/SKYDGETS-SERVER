export async function ensureIndexes(db) {
    try {
        console.log("Creating database indexes...");
        // 1. users
        const users = db.collection("user"); // better-auth uses "user" by default
        await users.createIndex({ email: 1 }, { unique: true });
        await users.createIndex({ googleId: 1 }, { unique: true, sparse: true });
        await users.createIndex({ role: 1 });
        // 2. categories
        const categories = db.collection("categories");
        await categories.createIndex({ slug: 1 }, { unique: true });
        await categories.createIndex({ parentId: 1 });
        await categories.createIndex({ path: 1 });
        // 3. products
        const products = db.collection("products");
        await products.createIndex({ slug: 1 }, { unique: true });
        await products.createIndex({ categoryPath: 1, status: 1, price: 1 });
        await products.createIndex({ status: 1, createdAt: -1 });
        await products.createIndex({ title: "text", description: "text", brand: "text" }, { name: "ProductTextIndex" });
        await products.createIndex({ condition: 1, categoryPath: 1 });
        // 4. carts
        const carts = db.collection("carts");
        await carts.createIndex({ userId: 1 }, { unique: true, sparse: true });
        await carts.createIndex({ guestToken: 1 }, { unique: true, sparse: true });
        // 5. orders
        const orders = db.collection("orders");
        await orders.createIndex({ orderNumber: 1 }, { unique: true });
        await orders.createIndex({ userId: 1, createdAt: -1 });
        await orders.createIndex({ orderStatus: 1, createdAt: -1 });
        await orders.createIndex({ paymentStatus: 1 });
        // 6. reviews
        const reviews = db.collection("reviews");
        await reviews.createIndex({ productId: 1, createdAt: -1 });
        await reviews.createIndex({ userId: 1, productId: 1 }, { unique: true });
        // 7. ai_listing_drafts
        const aiListingDrafts = db.collection("ai_listing_drafts");
        await aiListingDrafts.createIndex({ status: 1, createdAt: -1 });
        await aiListingDrafts.createIndex({ createdBy: 1 });
        // 8. chat_sessions
        const chatSessions = db.collection("chat_sessions");
        await chatSessions.createIndex({ userId: 1, lastMessageAt: -1 });
        // 9. chat_messages
        const chatMessages = db.collection("chat_messages");
        await chatMessages.createIndex({ sessionId: 1, createdAt: 1 });
        // 10. wishlists
        const wishlists = db.collection("wishlists");
        await wishlists.createIndex({ userId: 1 }, { unique: true });
        console.log("Database indexes verified/created successfully.");
    }
    catch (error) {
        console.error("Failed to ensure database indexes:", error);
    }
}
//# sourceMappingURL=ensure-indexes.js.map