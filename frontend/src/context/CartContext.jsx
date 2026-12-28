import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { readStorage, writeStorage } from '../utils/storage';

const CartContext = createContext(null);
const STORAGE_KEY = 'novacart-cart';

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => readStorage(STORAGE_KEY, []));

  useEffect(() => writeStorage(STORAGE_KEY, items), [items]);

  const value = useMemo(() => ({
    items,
    itemCount: items.reduce((count, item) => count + item.quantity, 0),
    subtotal: items.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
    addItem(product) {
      setItems((current) => {
        const existing = current.find((item) => item.product.id === product.id);
        return existing
          ? current.map((item) => item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item)
          : [...current, { product, quantity: 1 }];
      });
    },
    setQuantity(productId, quantity) {
      setItems((current) => quantity < 1
        ? current.filter((item) => item.product.id !== productId)
        : current.map((item) => item.product.id === productId
          ? { ...item, quantity }
          : item));
    },
    removeItem(productId) {
      setItems((current) => current.filter((item) => item.product.id !== productId));
    },
    clearCart() { setItems([]); },
  }), [items]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used inside CartProvider');
  return context;
}
