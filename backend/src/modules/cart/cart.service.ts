import { prisma } from '../../config/prisma';
import { NotFoundError, BadRequestError } from '../../utils/errors';
import { z } from 'zod';
import { addToCartSchema, updateCartItemSchema } from './cart.schema';
import { Decimal } from '@prisma/client/runtime/library';

export class CartService {
  static async getOrCreateCart(userId: string) {
    let cart = await prisma.cart.findUnique({
      where: { userId },
      include: {
        items: {
          include: {
            product: {
              include: {
                images: { where: { isPrimary: true }, take: 1 },
                inventory: true,
                unit: { select: { id: true, name: true, code: true } }
              }
            },
            variant: true
          }
        }
      }
    });

    if (!cart) {
      cart = await prisma.cart.create({
        data: { userId },
        include: {
          items: {
            include: {
              product: {
                include: {
                  images: { where: { isPrimary: true }, take: 1 },
                  inventory: true,
                  unit: { select: { id: true, name: true, code: true } }
                }
              },
              variant: true
            }
          }
        }
      });
    }

    // Server-side strict financial calculations
    let calculatedSubtotal = 0;
    const computedItems = cart.items.map((item) => {
      // Determine effective unit base price
      const effectiveBasePrice = item.product.discountPrice
        ? Number(item.product.discountPrice)
        : Number(item.product.basePrice);

      const additionalPrice = item.variant ? Number(item.variant.additionalPrice) : 0;
      const unitPrice = effectiveBasePrice + additionalPrice;
      const totalPrice = unitPrice * item.quantity;

      calculatedSubtotal += totalPrice;

      const availableStock = item.product.inventory
        ? Math.max(0, item.product.inventory.quantityOnHand - item.product.inventory.reservedQuantity)
        : 999;

      return {
        id: item.id,
        productId: item.productId,
        productName: item.product.name,
        productSlug: item.product.slug,
        sku: item.variant?.sku || item.product.sku,
        unit: item.product.unit,
        image: item.product.images[0]?.url || null,
        variantId: item.variantId,
        variantName: item.variant?.name || null,
        quantity: item.quantity,
        unitPrice,
        totalPrice,
        customizationNotes: item.customizationNotes,
        availableStock,
        isStockSufficient: item.product.inventory ? item.quantity <= availableStock : true
      };
    });

    return {
      id: cart.id,
      userId: cart.userId,
      items: computedItems,
      itemCount: computedItems.reduce((acc, i) => acc + i.quantity, 0),
      subtotal: calculatedSubtotal,
      currency: 'NGN'
    };
  }

  static async addItem(userId: string, data: z.infer<typeof addToCartSchema>) {
    const product = await prisma.product.findUnique({
      where: { id: data.productId },
      include: { inventory: true, variants: true }
    });

    if (!product || product.publicationStatus !== 'PUBLISHED') {
      throw new NotFoundError('Product not found or unavailable for purchase.');
    }

    if (product.isQuotationOnly) {
      throw new BadRequestError(
        'This product is quotation-based only. Please submit a custom order request instead of adding to cart.'
      );
    }

    if (data.variantId) {
      const variant = product.variants.find(v => v.id === data.variantId);
      if (!variant || !variant.isAvailable) {
        throw new BadRequestError('Selected product variant is invalid or out of stock.');
      }
    }

    if (product.inventory && product.inventory.isTracked) {
      const available = product.inventory.quantityOnHand - product.inventory.reservedQuantity;
      if (available < data.quantity) {
        throw new BadRequestError(
          `Insufficient stock available. Requested: ${data.quantity}, Available: ${Math.max(0, available)}.`
        );
      }
    }

    // Ensure cart exists
    const cart = await prisma.cart.upsert({
      where: { userId },
      update: {},
      create: { userId }
    });

    // Check if item already in cart
    const existingItem = await prisma.cartItem.findFirst({
      where: {
        cartId: cart.id,
        productId: data.productId,
        variantId: data.variantId || null
      }
    });

    if (existingItem) {
      const newQuantity = existingItem.quantity + data.quantity;
      if (product.inventory && product.inventory.isTracked) {
        const available = product.inventory.quantityOnHand - product.inventory.reservedQuantity;
        if (available < newQuantity) {
          throw new BadRequestError(
            `Cannot add ${data.quantity} more. Current cart quantity (${existingItem.quantity}) plus requested exceeds available stock (${available}).`
          );
        }
      }

      await prisma.cartItem.update({
        where: { id: existingItem.id },
        data: {
          quantity: newQuantity,
          customizationNotes: data.customizationNotes || existingItem.customizationNotes
        }
      });
    } else {
      await prisma.cartItem.create({
        data: {
          cartId: cart.id,
          productId: data.productId,
          variantId: data.variantId || null,
          quantity: data.quantity,
          customizationNotes: data.customizationNotes
        }
      });
    }

    return this.getOrCreateCart(userId);
  }

  static async updateItemQuantity(userId: string, itemId: string, data: z.infer<typeof updateCartItemSchema>) {
    const item = await prisma.cartItem.findUnique({
      where: { id: itemId },
      include: {
        cart: true,
        product: { include: { inventory: true } }
      }
    });

    if (!item || item.cart.userId !== userId) {
      throw new NotFoundError('Cart item not found.');
    }

    if (item.product.inventory && item.product.inventory.isTracked) {
      const available = item.product.inventory.quantityOnHand - item.product.inventory.reservedQuantity;
      if (available < data.quantity) {
        throw new BadRequestError(
          `Insufficient stock. Available: ${Math.max(0, available)}, Requested: ${data.quantity}.`
        );
      }
    }

    await prisma.cartItem.update({
      where: { id: itemId },
      data: {
        quantity: data.quantity,
        ...(data.customizationNotes !== undefined && { customizationNotes: data.customizationNotes })
      }
    });

    return this.getOrCreateCart(userId);
  }

  static async removeItem(userId: string, itemId: string) {
    const item = await prisma.cartItem.findUnique({
      where: { id: itemId },
      include: { cart: true }
    });

    if (!item || item.cart.userId !== userId) {
      throw new NotFoundError('Cart item not found.');
    }

    await prisma.cartItem.delete({
      where: { id: itemId }
    });

    return this.getOrCreateCart(userId);
  }

  static async clearCart(userId: string) {
    const cart = await prisma.cart.findUnique({ where: { userId } });
    if (cart) {
      await prisma.cartItem.deleteMany({
        where: { cartId: cart.id }
      });
    }
    return this.getOrCreateCart(userId);
  }
}
