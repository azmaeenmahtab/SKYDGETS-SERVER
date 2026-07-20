import { contactRepository } from "../repositories/contact.repository.js";
export const contactService = {
    async saveMessage(input) {
        return contactRepository.save(input);
    },
};
//# sourceMappingURL=contact.service.js.map