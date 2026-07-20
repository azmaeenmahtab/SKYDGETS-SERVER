import { ApiError } from "../utils/ApiError.js";
/**
 * Factory middleware: validates req.body against a Zod schema.
 * Usage: router.post("/", validate(createProductSchema), controller.create)
 */
export function validate(schema) {
    return (req, res, next) => {
        const result = schema.safeParse(req.body);
        if (!result.success) {
            const messages = result.error.issues
                .map((i) => `${i.path.join(".")}: ${i.message}`)
                .join(", ");
            next(new ApiError(422, `Validation failed: ${messages}`));
            return;
        }
        req.body = result.data;
        next();
    };
}
//# sourceMappingURL=validate.middleware.js.map