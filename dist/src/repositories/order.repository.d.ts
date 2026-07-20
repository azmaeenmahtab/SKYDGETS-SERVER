import { ObjectId } from "mongodb";
import type { Order, StatusEvent } from "../types/order.types.js";
export declare const orderRepository: {
    create(orderDoc: Omit<Order, "_id" | "createdAt" | "updatedAt">): Promise<Order>;
    findByUserId(userId: string | ObjectId): Promise<Order[]>;
    findByOrderNumber(orderNumber: string): Promise<Order | null>;
    findById(id: string | ObjectId): Promise<Order | null>;
    findAll(): Promise<Order[]>;
    /**
     * Update orderStatus and push a new StatusEvent to statusHistory.
     * Never overwrites the statusHistory array — appends only.
     */
    updateStatus(id: string | ObjectId, status: Order["orderStatus"], statusEvent: StatusEvent): Promise<Order | null>;
    count(filter?: {
        orderStatus?: Order["orderStatus"];
    }): Promise<number>;
    findDeliveredOrderByProduct(userId: string | ObjectId, productId: string | ObjectId): Promise<Order | null>;
};
//# sourceMappingURL=order.repository.d.ts.map