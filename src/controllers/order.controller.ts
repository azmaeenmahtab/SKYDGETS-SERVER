// Placeholder — order controller to be implemented in a future prompt.
import type { Request, Response } from "express";

export const orderController = {
  async list(req: Request, res: Response): Promise<void> {
    res.status(501).json({ error: "Not implemented yet" });
  },
  async getById(req: Request, res: Response): Promise<void> {
    res.status(501).json({ error: "Not implemented yet" });
  },
  async create(req: Request, res: Response): Promise<void> {
    res.status(501).json({ error: "Not implemented yet" });
  },
  async updateStatus(req: Request, res: Response): Promise<void> {
    res.status(501).json({ error: "Not implemented yet" });
  },
};
