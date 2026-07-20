import { z } from "zod";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, "../../.env") });
const envSchema = z.object({
    PORT: z.string().default("5000"),
    MONGODB_URI: z.string().min(1, "MONGODB_URI is required"),
    FRONTEND_URL: z.string().url("FRONTEND_URL must be a valid URL"),
    AUTH_SERVER_URL: z.string().url("AUTH_SERVER_URL must be a valid URL"),
    CLOUDINARY_CLOUD_NAME: z.string().min(1, "CLOUDINARY_CLOUD_NAME is required"),
    CLOUDINARY_API_KEY: z.string().min(1, "CLOUDINARY_API_KEY is required"),
    CLOUDINARY_API_SECRET: z.string().min(1, "CLOUDINARY_API_SECRET is required"),
    GEMINI_API_KEY: z.string().min(1, "GEMINI_API_KEY is required"),
    NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
});
function validateEnv() {
    const result = envSchema.safeParse(process.env);
    if (!result.success) {
        const missing = result.error.issues.map((issue) => {
            const field = issue.path.join(".");
            return `  • ${field}: ${issue.message}`;
        });
        console.error("\n❌ Environment variable validation failed. The following are missing or invalid:\n" +
            missing.join("\n") +
            "\n\nPlease check your .env file against .env.example and ensure all required variables are set.\n");
        process.exit(1);
    }
    return result.data;
}
export const env = validateEnv();
//# sourceMappingURL=env.js.map