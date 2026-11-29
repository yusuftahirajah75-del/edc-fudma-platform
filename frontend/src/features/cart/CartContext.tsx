import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Cart, CartItem, Product } from '../../types';
import { cartService } from '../../services/cart.service';
import { useAuth } from '../auth/AuthContext';

interface CartContextType {
  cart: Cart | null;
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  isLoading: boolean;
  addItem: (product: Product, variantId?: string | null, quantity?: number, customizationNotes?: string) => Promise<void>;
  updateItemQuantity: (itemId: string, quantity: number) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  refreshCart: () => Promise<void>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const GUEST_CART_STORAGE_KEY = 'edc_fudma_guest_cart';

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [cart, setCart] = useState<Cart | null>(null);
  const [guestItems, setGuestItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(GUEST_CART_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Sync guest cart to localStorage
  useEffect(() => {
    if (!isAuthenticated) {
      localStorage.setItem(GUEST_CART_STORAGE_KEY, JSON.stringify(guestItems));
    }
  }, [guestItems, isAuthenticated]);

  const refreshCart = useCallback(async () => {
    if (!isAuthenticated) return;
    setIsLoading(true);
    try {
      const response = await cartService.getCart();
      if (response.success && response.data) {
        setCart(response.data);
      }
    } catch {
      // If error or unauthenticated, cart is null
      setCart(null);
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated) {
      refreshCart();
    } else {
      setCart(null);
    }
  }, [isAuthenticated, refreshCart]);

  const currentItems = isAuthenticated ? cart?.items || [] : guestItems;

  const itemCount = currentItems.reduce((acc, item) => acc + item.quantity, 0);

  const subtotal = currentItems.reduce((acc, item) => {
    const price = Number(item.unitPrice) || 0;
    return acc + price * item.quantity;
  }, 0);

  const addItem = async (
    product: Product,
    variantId?: string | null,
    quantity = 1,
    customizationNotes?: string
  ) => {
    if (isAuthenticated) {
      setIsLoading(true);
      try {
        await cartService.addItem({
          productId: product.id,
          variantId: variantId || null,
          quantity,
          customizationNotes,
        });
        await refreshCart();
      } finally {
        setIsLoading(false);
      }
    } else {
      // Guest mode
      setGuestItems(prev => {
        const existingIdx = prev.findIndex(
          i => i.productId === product.id && i.variantId === (variantId || null)
        );
        const unitPrice = product.discountPrice ? Number(product.discountPrice) : Number(product.basePrice);
        if (existingIdx > -1) {
          const updated = [...prev];
          const newQty = updated[existingIdx].quantity + quantity;
          updated[existingIdx] = {
            ...updated[existingIdx],
            quantity: newQty,
            subtotal: newQty * unitPrice,
            customizationNotes: customizationNotes || updated[existingIdx].customizationNotes,
          };
          return updated;
        } else {
          const newItem: CartItem = {
            id: `guest-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
            cartId: 'guest-cart',
            productId: product.id,
            variantId: variantId || null,
            quantity,
            unitPrice,
            subtotal: unitPrice * quantity,
            customizationNotes,
            product,
          };
          return [...prev, newItem];
        }
      });
    }
  };

  const updateItemQuantity = async (itemId: string, quantity: number) => {
    if (quantity <= 0) {
      await removeItem(itemId);
      return;
    }

    if (isAuthenticated) {
      setIsLoading(true);
      try {
        await cartService.updateItem(itemId, { quantity });
        await refreshCart();
      } finally {
        setIsLoading(false);
      }
    } else {
      setGuestItems(prev =>
        prev.map(item => {
          if (item.id === itemId) {
            const price = Number(item.unitPrice);
            return { ...item, quantity, subtotal: price * quantity };
          }
          return item;
        })
      );
    }
  };

  const removeItem = async (itemId: string) => {
    if (isAuthenticated) {
      setIsLoading(true);
      try {
        await cartService.removeItem(itemId);
        await refreshCart();
      } finally {
        setIsLoading(false);
      }
    } else {
      setGuestItems(prev => prev.filter(item => item.id !== itemId));
    }
  };

  const clearCart = async () => {
    if (isAuthenticated) {
      setIsLoading(true);
      try {
        await cartService.clearCart();
        await refreshCart();
      } finally {
        setIsLoading(false);
      }
    } else {
      setGuestItems([]);
      localStorage.removeItem(GUEST_CART_STORAGE_KEY);
    }
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        items: currentItems,
        itemCount,
        subtotal,
        isLoading,
        addItem,
        updateItemQuantity,
        removeItem,
        clearCart,
        refreshCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = (): CartContextType => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

