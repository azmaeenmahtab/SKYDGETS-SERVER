import { ObjectId } from "mongodb";
import { cartRepository } from "../repositories/cart.repository.js";
import { productRepository } from "../repositories/product.repository.js";
import { ApiError } from "../utils/ApiError.js";
import type { CartItem } from "../types/cart.types.js";

// The populated cart item shape — returned by getCart, carries live product data
export interface PopulatedCartItem {
  productId: string;
  quantity: number;
  priceAtAdd: number;
  addedAt: Date;
  // live product data
  title: string;
  image: string;
  currentPrice: number;
  stock: number;
  condition: string;
}

export interface PopulatedCart {
  items: PopulatedCartItem[];
}

// Helper: resolve cart by userId or guestToken
async function getCartItems(
  userId?: string,
  guestToken?: string
): Promise<CartItem[]> {
  if (userId) {
    const cart = await cartRepository.findByUserId(userId);
    return cart?.items ?? [];
  }
  if (guestToken) {
    const cart = await cartRepository.findByGuestToken(guestToken);
    return cart?.items ?? [];
  }
  return [];
}

// Helper: persist cart items
async function saveCartItems(
  userId: string | undefined,
  guestToken: string | undefined,
  items: CartItem[]
): Promise<void> {
  if (userId) {
    await cartRepository.upsertForUser(userId, items);
  } else if (guestToken) {
    await cartRepository.upsertForGuest(guestToken, items);
  }
}

export const cartService = {
  /**
   * Fetch cart with live product data populated on every item.
   * Frontend needs both priceAtAdd and currentPrice to show "price may have changed".
   */
  async getCart(
    userId?: string,
    guestToken?: string
  ): Promise<PopulatedCart> {
    const items = await getCartItems(userId, guestToken);

    if (items.length === 0) {
      return { items: [] };
    }

    // Populate each item with live product data
    const populated = await Promise.all(
      items.map(async (item) => {
        const product = await productRepository.findById(item.productId);
        if (!product) {
          // Product deleted — skip it silently (will be pruned on next mutation)
          return null;
        }
        const primaryImage =
          product.images.find((img) => img.isPrimary)?.url ??
          product.images[0]?.url ??
          "";
        return {
          productId: item.productId.toString(),
          quantity: item.quantity,
          priceAtAdd: item.priceAtAdd,
          addedAt: item.addedAt,
          title: product.title,
          image: primaryImage,
          currentPrice: product.price,
          stock: product.stock,
          condition: product.condition,
        } satisfies PopulatedCartItem;
      })
    );

    return {
      items: populated.filter((i): i is PopulatedCartItem => i !== null),
    };
  },

  /**
   * Add item to cart. If already exists, increment quantity.
   * Validates quantity does not exceed current product.stock.
   */
  async addItem(
    userId: string | undefined,
    guestToken: string | undefined,
    productId: string,
    quantity: number
  ): Promise<PopulatedCart> {
    const product = await productRepository.findById(productId);
    if (!product || product.status !== "published") {
      throw new ApiError(404, "Product not found");
    }

    const items = await getCartItems(userId, guestToken);
    const existingIdx = items.findIndex(
      (i) => i.productId.toString() === productId
    );

    if (existingIdx >= 0) {
      const newQty = items[existingIdx].quantity + quantity;
      if (newQty > product.stock) {
        throw new ApiError(
          400,
          `Only ${product.stock} unit(s) available for "${product.title}"`
        );
      }
      items[existingIdx] = { ...items[existingIdx], quantity: newQty };
    } else {
      if (quantity > product.stock) {
        throw new ApiError(
          400,
          `Only ${product.stock} unit(s) available for "${product.title}"`
        );
      }
      items.push({
        productId: new ObjectId(productId),
        quantity,
        priceAtAdd: product.price,
        addedAt: new Date(),
      });
    }

    await saveCartItems(userId, guestToken, items);
    return this.getCart(userId, guestToken);
  },

  /**
   * Update item quantity. If quantity is 0, remove the item.
   */
  async updateItem(
    userId: string | undefined,
    guestToken: string | undefined,
    productId: string,
    quantity: number
  ): Promise<PopulatedCart> {
    let items = await getCartItems(userId, guestToken);

    if (quantity === 0) {
      items = items.filter((i) => i.productId.toString() !== productId);
    } else {
      const idx = items.findIndex((i) => i.productId.toString() === productId);
      if (idx < 0) {
        throw new ApiError(404, "Item not found in cart");
      }
      // Validate against current stock
      const product = await productRepository.findById(productId);
      if (!product) throw new ApiError(404, "Product not found");
      if (quantity > product.stock) {
        throw new ApiError(
          400,
          `Only ${product.stock} unit(s) available for "${product.title}"`
        );
      }
      items[idx] = { ...items[idx], quantity };
    }

    await saveCartItems(userId, guestToken, items);
    return this.getCart(userId, guestToken);
  },

  /**
   * Remove a single item from the cart.
   */
  async removeItem(
    userId: string | undefined,
    guestToken: string | undefined,
    productId: string
  ): Promise<PopulatedCart> {
    let items = await getCartItems(userId, guestToken);
    items = items.filter((i) => i.productId.toString() !== productId);
    await saveCartItems(userId, guestToken, items);
    return this.getCart(userId, guestToken);
  },

  /**
   * Clear entire cart (called after successful order placement).
   */
  async clearCart(
    userId: string | undefined,
    guestToken: string | undefined
  ): Promise<void> {
    await saveCartItems(userId, guestToken, []);
  },

  /**
   * Merge guest cart into authenticated user's cart (called after login).
   * Overlapping products have quantities summed, capped at product.stock.
   * Guest cart is deleted after merge.
   */
  async mergeGuestCart(userId: string, guestToken: string): Promise<void> {
    const [userCart, guestCart] = await Promise.all([
      cartRepository.findByUserId(userId),
      cartRepository.findByGuestToken(guestToken),
    ]);

    if (!guestCart || guestCart.items.length === 0) {
      // Nothing to merge
      return;
    }

    const userItems: CartItem[] = userCart?.items ? [...userCart.items] : [];

    for (const guestItem of guestCart.items) {
      const product = await productRepository.findById(guestItem.productId);
      if (!product) continue; // skip deleted products

      const existingIdx = userItems.findIndex(
        (i) => i.productId.toString() === guestItem.productId.toString()
      );

      if (existingIdx >= 0) {
        const summedQty = userItems[existingIdx].quantity + guestItem.quantity;
        userItems[existingIdx] = {
          ...userItems[existingIdx],
          quantity: Math.min(summedQty, product.stock),
        };
      } else {
        userItems.push({
          productId: guestItem.productId,
          quantity: Math.min(guestItem.quantity, product.stock),
          priceAtAdd: guestItem.priceAtAdd,
          addedAt: guestItem.addedAt,
        });
      }
    }

    await cartRepository.upsertForUser(userId, userItems);
    await cartRepository.deleteByGuestToken(guestToken);
  },
};
