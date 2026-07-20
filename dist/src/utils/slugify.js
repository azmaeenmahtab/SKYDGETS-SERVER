/**
 * Converts a string to a URL-friendly slug.
 * e.g. "iPhone 14 Pro Max" → "iphone-14-pro-max"
 */
export function slugify(text) {
    return text
        .toLowerCase()
        .trim()
        .replace(/[^\w\s-]/g, "")
        .replace(/[\s_-]+/g, "-")
        .replace(/^-+|-+$/g, "");
}
//# sourceMappingURL=slugify.js.map