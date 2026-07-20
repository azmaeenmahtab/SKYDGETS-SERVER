import { contactService } from "../services/contact.service.js";
export const contactController = {
    create: async (req, res) => {
        const { name, email, message } = req.body;
        const saved = await contactService.saveMessage({ name, email, message });
        res.status(201).json({
            success: true,
            message: "Contact message saved successfully",
            data: saved,
        });
    },
};
//# sourceMappingURL=contact.controller.js.map