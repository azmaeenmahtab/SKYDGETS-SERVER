import { ObjectId } from "mongodb";
export interface ContactMessage {
    _id?: ObjectId;
    name: string;
    email: string;
    message: string;
    createdAt?: Date;
}
export declare const contactRepository: {
    save(message: Omit<ContactMessage, "_id" | "createdAt">): Promise<ContactMessage>;
};
//# sourceMappingURL=contact.repository.d.ts.map