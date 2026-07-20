import { contactRepository, ContactMessage } from "../repositories/contact.repository.js";

export const contactService = {
  async saveMessage(input: Omit<ContactMessage, "_id" | "createdAt">): Promise<ContactMessage> {
    return contactRepository.save(input);
  },
};
