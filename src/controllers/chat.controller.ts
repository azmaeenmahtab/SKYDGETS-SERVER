// Placeholder — chat controller to be implemented in a future prompt.
import type { Request, Response } from "express";

export const chatController = {
  async sendMessage(req: Request, res: Response): Promise<void> {
    res.status(501).json({ error: "Not implemented yet" });
  },
  async getHistory(req: Request, res: Response): Promise<void> {
    res.status(501).json({ error: "Not implemented yet" });
  },
};
