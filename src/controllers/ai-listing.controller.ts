// Placeholder — AI listing controller to be implemented in a future prompt.
import type { Request, Response } from "express";

export const aiListingController = {
  async create(req: Request, res: Response): Promise<void> {
    res.status(501).json({ error: "Not implemented yet" });
  },
  async getById(req: Request, res: Response): Promise<void> {
    res.status(501).json({ error: "Not implemented yet" });
  },
  async approve(req: Request, res: Response): Promise<void> {
    res.status(501).json({ error: "Not implemented yet" });
  },
  async reject(req: Request, res: Response): Promise<void> {
    res.status(501).json({ error: "Not implemented yet" });
  },
};
