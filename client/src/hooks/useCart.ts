import { useState, useCallback } from 'react';
import type { Product, Topping } from '@shared/schema';

export interface CartItem {
  id: string;
  product: Product;
  quantity: number;
  selectedToppings: Topping[];
  notes?: string;
  totalPrice: number;
}

export function useCart() {
  const [cart, setCart] = useState<CartItem[]>([]);

  const addToCart = useCallback((
    product: Product,
    quantity: number,
    selectedToppings: Topping[],
    notes?: string
  ) => {
    const toppingsPrice = selectedToppings.reduce((sum, topping) => sum + topping.price, 0);
    const totalPrice = (product.price + toppingsPrice) * quantity;

    const cartItem: CartItem = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      product,
      quantity,
      selectedToppings,
      notes,
      totalPrice,
    };

    setCart(prevCart => [...prevCart, cartItem]);
  }, []);

  const removeFromCart = useCallback((itemId: string) => {
    setCart(prevCart => prevCart.filter(item => item.id !== itemId));
  }, []);

  const updateQuantity = useCallback((itemId: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      removeFromCart(itemId);
      return;
    }

    setCart(prevCart => 
      prevCart.map(item => {
        if (item.id === itemId) {
          const toppingsPrice = item.selectedToppings.reduce((sum, topping) => sum + topping.price, 0);
          const totalPrice = (item.product.price + toppingsPrice) * newQuantity;
          return { ...item, quantity: newQuantity, totalPrice };
        }
        return item;
      })
    );
  }, [removeFromCart]);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const getTotalItems = useCallback(() => {
    return cart.reduce((sum, item) => sum + item.quantity, 0);
  }, [cart]);

  const getTotalPrice = useCallback(() => {
    return cart.reduce((sum, item) => sum + item.totalPrice, 0);
  }, [cart]);

  return {
    cart,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    getTotalItems,
    getTotalPrice,
  };
}
