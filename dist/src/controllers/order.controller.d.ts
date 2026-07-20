export declare const orderController: {
    /**
     * POST /orders — checkout
     * verifyJWT is optional (supports guest checkout)
     */
    checkout: import("express").RequestHandler<import("express-serve-static-core").ParamsDictionary, any, any, import("qs").ParsedQs, Record<string, any>>;
    /**
     * GET /orders — logged-in user's own order history
     */
    list: import("express").RequestHandler<import("express-serve-static-core").ParamsDictionary, any, any, import("qs").ParsedQs, Record<string, any>>;
    /**
     * GET /orders/:orderNumber — single order detail
     * Accessible by owner, admin, or if it's a guest order (identified by orderNumber)
     */
    getByOrderNumber: import("express").RequestHandler<import("express-serve-static-core").ParamsDictionary, any, any, import("qs").ParsedQs, Record<string, any>>;
    /**
     * PATCH /orders/:id/status — admin only, updates orderStatus + pushes to statusHistory
     */
    updateStatus: import("express").RequestHandler<import("express-serve-static-core").ParamsDictionary, any, any, import("qs").ParsedQs, Record<string, any>>;
};
//# sourceMappingURL=order.controller.d.ts.map