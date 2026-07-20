/**
 * Custom application error class.
 * Controllers/services throw this; error.middleware catches and shapes the response.
 */
export declare class ApiError extends Error {
    readonly statusCode: number;
    constructor(statusCode: number, message: string);
}
//# sourceMappingURL=ApiError.d.ts.map