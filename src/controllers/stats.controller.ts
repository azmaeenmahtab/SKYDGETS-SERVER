import type { Request, Response } from "express";
import { statsService } from "../services/stats.service.js";

export const statsController = {
  getSummary: async (req: Request, res: Response): Promise<void> => {
    const summary = await statsService.getSummary();
    res.status(200).json(summary);
  },
};
