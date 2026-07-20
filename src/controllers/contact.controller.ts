import type { Request, Response } from "express";
import { contactService } from "../services/contact.service.js";

export const contactController = {
  create: async (req: Request, res: Response): Promise<void> => {
    const { name, email, message } = req.body;
    const saved = await contactService.saveMessage({ name, email, message });
    res.status(201).json({
      success: true,
      message: "Contact message saved successfully",
      data: saved,
    });
  },
};
