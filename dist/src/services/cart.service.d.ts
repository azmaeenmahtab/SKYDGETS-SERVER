export interface PopulatedCartItem {
    productId: string;
    quantity: number;
    priceAtAdd: number;
    addedAt: Date;
    title: string;
    image: string;
    currentPrice: number;
    stock: number;
    condition: string;
}
export interface PopulatedCart {
    items: PopulatedCartItem[];
}
export declare const cartService: {
    /**
     * Fetch cart with live product data populated on every item.
     * Frontend needs both priceAtAdd and currentPrice to show "price may have changed".
     */
    getCart(userId?: string, guestToken?: string): Promise<PopulatedCart>;
    /**
     * Add item to cart. If already exists, increment quantity.
     * Validates quantity does not exceed current product.stock.
     */
    addItem(userId: string | undefined, guestToken: string | undefined, productId: string, quantity: number): Promise<PopulatedCart>;
    /**
     * Update item quantity. If quantity is 0, remove the item.
     */
    updateItem(userId: string | undefined, guestToken: string | undefined, productId: string, quantity: number): Promise<PopulatedCart>;
    /**
     * Remove a single item from the cart.
     */
    removeItem(userId: string | undefined, guestToken: string | undefined, productId: string): Promise<PopulatedCart>;
    /**
     * Clear entire cart (called after successful order placement).
     */
    clearCart(userId: string | undefined, guestToken: string | undefined): Promise<void>;
    /**
     * Merge guest cart into authenticated user's cart (called after login).
     * Overlapping products have quantities summed, capped at product.stock.
     * Guest cart is deleted after merge.
     */
    mergeGuestCart(userId: string, guestToken: string): Promise<void>;
};
//# sourceMappingURL=cart.service.d.ts.map