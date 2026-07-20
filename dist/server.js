/**
 * Local development entry point.
 * Imports the Express app and calls .listen().
 * Not used in production (Vercel uses api/index.ts instead).
 */
import app from "./src/app.js";
import { env } from "./src/config/env.js";
app.listen(env.PORT, () => {
    console.log(`\n🚀 SKYDGETS Backend running on http://localhost:${env.PORT}`);
    console.log(`   Health: http://localhost:${env.PORT}/api/v1/health\n`);
});
//# sourceMappingURL=server.js.map