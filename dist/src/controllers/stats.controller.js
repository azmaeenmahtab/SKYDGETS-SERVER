import { statsService } from "../services/stats.service.js";
export const statsController = {
    getSummary: async (req, res) => {
        const summary = await statsService.getSummary();
        res.status(200).json(summary);
    },
};
//# sourceMappingURL=stats.controller.js.map