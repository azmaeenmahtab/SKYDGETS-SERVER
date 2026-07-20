import type { Request, Response, NextFunction } from "express";
/**
 * Verifies the Bearer JWT issued by the Better Auth server (Next.js app).
 * Express only verifies, never issues.
 */
export declare function verifyJWT(req: Request, res: Response, next: NextFunction): Promise<void>;
/**
 * Must be used after verifyJWT. Rejects non-admin users.
 */
export declare function requireAdmin(req: Request, res: Response, next: NextFunction): void;
//# sourceMappingURL=auth.middleware.d.ts.map