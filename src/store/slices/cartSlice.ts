import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  image: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

interface CartState {
  items: CartItem[];
}

// Load initial state from localStorage
const loadCartFromStorage = (): CartItem[] => {
  try {
    const serializedCart = localStorage.getItem('cart');
    if (serializedCart === null) {
      return [];
    }
    return JSON.parse(serializedCart);
  } catch (err) {
    console.warn('Failed to load cart from localStorage:', err);
    return [];
  }
};

const initialState: CartState = {
  items: loadCartFromStorage(),
};

// Save cart to localStorage
const saveCartToStorage = (items: CartItem[]) => {
  try {
    localStorage.setItem('cart', JSON.stringify(items));
  } catch (err) {
    console.warn('Failed to save cart to localStorage:', err);
  }
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart: (state, action: PayloadAction<Product>) => {
      const existingItem = state.items.find(
        item => item.product.id === action.payload.id
      );
      
      if (existingItem) {
        existingItem.quantity += 1;
      } else {
        state.items.push({
          product: action.payload,
          quantity: 1,
        });
      }
      // Save to localStorage after state change
      saveCartToStorage(state.items);
    },
    removeFromCart: (state, action: PayloadAction<number>) => {
      state.items = state.items.filter(
        item => item.product.id !== action.payload
      );
      // Save to localStorage after state change
      saveCartToStorage(state.items);
    },
    updateQuantity: (state, action: PayloadAction<{ id: number; quantity: number }>) => {
      const item = state.items.find(
        item => item.product.id === action.payload.id
      );
      
      if (item) {
        if (action.payload.quantity <= 0) {
          state.items = state.items.filter(
            item => item.product.id !== action.payload.id
          );
        } else {
          item.quantity = action.payload.quantity;
        }
      }
      // Save to localStorage after state change
      saveCartToStorage(state.items);
    },
    clearCart: (state) => {
      state.items = [];
      // Save to localStorage after state change
      saveCartToStorage(state.items);
    },
  },
});

export const { addToCart, removeFromCart, updateQuantity, clearCart } = cartSlice.actions;
export default cartSlice.reducer;
