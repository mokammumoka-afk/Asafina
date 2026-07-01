import React, { createContext, useContext, useReducer } from 'react';

export interface CartItem {
  menuItemId: string;
  name: string;
  nameAr: string;
  image: string;
  quantity: number;
  size: 'small' | 'medium' | 'large';
  unitPrice: number;
  totalPrice: number;
}

interface CartState {
  items: CartItem[];
  total: number;
}

type CartAction =
  | { type: 'ADD_ITEM'; payload: CartItem }
  | { type: 'REMOVE_ITEM'; payload: { menuItemId: string; size: string } }
  | { type: 'UPDATE_QTY'; payload: { menuItemId: string; size: string; quantity: number } }
  | { type: 'CLEAR' };

const calcTotal = (items: CartItem[]) =>
  items.reduce((sum, item) => sum + item.totalPrice, 0);

const cartReducer = (state: CartState, action: CartAction): CartState => {
  switch (action.type) {
    case 'ADD_ITEM': {
      const key = `${action.payload.menuItemId}-${action.payload.size}`;
      const existing = state.items.findIndex(
        (i) => `${i.menuItemId}-${i.size}` === key
      );
      let items: CartItem[];
      if (existing >= 0) {
        items = state.items.map((item, idx) =>
          idx === existing
            ? {
                ...item,
                quantity: item.quantity + action.payload.quantity,
                totalPrice: (item.quantity + action.payload.quantity) * item.unitPrice,
              }
            : item
        );
      } else {
        items = [...state.items, action.payload];
      }
      return { items, total: calcTotal(items) };
    }
    case 'REMOVE_ITEM': {
      const items = state.items.filter(
        (i) => !(i.menuItemId === action.payload.menuItemId && i.size === action.payload.size)
      );
      return { items, total: calcTotal(items) };
    }
    case 'UPDATE_QTY': {
      const items = state.items.map((item) =>
        item.menuItemId === action.payload.menuItemId && item.size === action.payload.size
          ? { ...item, quantity: action.payload.quantity, totalPrice: action.payload.quantity * item.unitPrice }
          : item
      );
      return { items, total: calcTotal(items) };
    }
    case 'CLEAR':
      return { items: [], total: 0 };
    default:
      return state;
  }
};

interface CartContextType extends CartState {
  addItem: (item: CartItem) => void;
  removeItem: (menuItemId: string, size: string) => void;
  updateQty: (menuItemId: string, size: string, quantity: number) => void;
  clearCart: () => void;
  itemCount: number;
}

const CartContext = createContext<CartContextType>({} as CartContextType);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(cartReducer, { items: [], total: 0 });

  return (
    <CartContext.Provider
      value={{
        ...state,
        addItem: (item) => dispatch({ type: 'ADD_ITEM', payload: item }),
        removeItem: (menuItemId, size) => dispatch({ type: 'REMOVE_ITEM', payload: { menuItemId, size } }),
        updateQty: (menuItemId, size, quantity) =>
          dispatch({ type: 'UPDATE_QTY', payload: { menuItemId, size, quantity } }),
        clearCart: () => dispatch({ type: 'CLEAR' }),
        itemCount: state.items.reduce((sum, i) => sum + i.quantity, 0),
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
