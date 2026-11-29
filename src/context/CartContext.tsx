"use client";

import { createContext, useContext, useState, useEffect, ReactNode, useMemo } from "react";
import { productsData } from "@/data/products";

export interface CartItem {
  productId: string;
  quantity: number;
}

export interface CartItemWithDetails extends CartItem {
  name: string;
  category: string;
  price: number;
  oldPrice?: number;
  image: string;
}

interface CartContextType {
  cart: CartItemWithDetails[];
  rawCart: CartItem[];
  addToCart: (productId: string) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  totalItems: number;
  subtotal: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

// Helper pour enrichir le panier avec les données produits actuelles
function enrichCart(rawCart: CartItem[]): CartItemWithDetails[] {
  const enriched: CartItemWithDetails[] = [];
  for (const item of rawCart) {
    const product = productsData.find((p) => p.id === item.productId);
    if (product) {
      enriched.push({
        productId: product.id,
        quantity: item.quantity,
        name: product.name,
        category: product.category,
        price: product.price,
        oldPrice: product.oldPrice,
        image: product.image,
      });
    }
  }
  return enriched;
}

export function CartProvider({ children }: { children: ReactNode }) {
  // Initialize state from localStorage to avoid setState in effect
  const [rawCart, setRawCart] = useState<CartItem[]>(() => {
    if (typeof window !== "undefined") {
      const savedCart = localStorage.getItem("helvetiawood_cart");
      if (savedCart) {
        try {
          return JSON.parse(savedCart);
        } catch {
          return [];
        }
      }
    }
    return [];
  });
  const [isHydrated, setIsHydrated] = useState(false);

  // Mark as hydrated after mount - use setTimeout to defer to next tick
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsHydrated(true);
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  // Bei jeder Änderung im localStorage speichern
  useEffect(() => {
    if (isHydrated) {
      localStorage.setItem("helvetiawood_cart", JSON.stringify(rawCart));
    }
  }, [rawCart, isHydrated]);

  const addToCart = (productId: string) => {
    setRawCart((prevCart) => {
      const existing = prevCart.find((item) => item.productId === productId);
      if (existing) {
        return prevCart.map((item) =>
          item.productId === productId ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prevCart, { productId, quantity: 1 }];
    });
  };

  const removeFromCart = (productId: string) => {
    setRawCart((prevCart) => prevCart.filter((item) => item.productId !== productId));
  };

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setRawCart((prevCart) =>
      prevCart.map((item) => (item.productId === productId ? { ...item, quantity } : item))
    );
  };

  const clearCart = () => setRawCart([]);

  // Enrichir le panier avec les données produits actuelles (prix toujours à jour)
  const cart = useMemo(() => enrichCart(rawCart), [rawCart]);

  const totalItems = cart.reduce((acc, item) => acc + item.quantity, 0);
  const subtotal = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);

  // Pendant l'hydratation, retourner des valeurs vides pour éviter les erreurs d'hydratation
  if (!isHydrated) {
    return (
      <CartContext.Provider
        value={{
          cart: [],
          rawCart: [],
          addToCart,
          removeFromCart,
          updateQuantity,
          clearCart,
          totalItems: 0,
          subtotal: 0,
        }}
      >
        {children}
      </CartContext.Provider>
    );
  }

  return (
    <CartContext.Provider
      value={{
        cart,
        rawCart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        totalItems,
        subtotal,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart muss innerhalb eines CartProviders verwendet werden");
  }
  return context;
}