// Augment Express Request to include req.user set by verifyJWT middleware.
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        role: "customer" | "admin";
      };
    }
  }
}

export {};
