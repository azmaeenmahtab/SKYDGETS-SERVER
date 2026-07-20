import { ContactMessage } from "../repositories/contact.repository.js";
export declare const contactService: {
    saveMessage(input: Omit<ContactMessage, "_id" | "createdAt">): Promise<ContactMessage>;
};
//# sourceMappingURL=contact.service.d.ts.map