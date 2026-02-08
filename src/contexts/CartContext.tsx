import type { ReactNode } from "react";
import { createContext, useContext } from "react";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { addToCart, removeFromCart, clearCart as clearCartAction } from "../store/slices/cartSlice";
import type { Product } from "../store/slices/cartSlice";

interface CartContextType {
  cart: any[];
  addProductToCart: (product: Product) => void;
  removeProductFromCart: (productId: number) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({children}: {children: ReactNode}) {
    const dispatch = useAppDispatch();
    const cartItems = useAppSelector(state => state.cart.items);

    const addProductToCart = (product: Product) => {
        dispatch(addToCart(product));
    };

    const removeProductFromCart = (productId: number) => {
        dispatch(removeFromCart(productId));
    };

    const clearCart = () => {
        dispatch(clearCartAction());
    };

    return (
        <CartContext.Provider
            value={{ 
                cart: cartItems, 
                addProductToCart, 
                removeProductFromCart, 
                clearCart 
            }}>
            {children}
        </CartContext.Provider>
    )
}

export const useCart = () => {
    const context = useContext(CartContext);
    if (context === undefined) {
        throw new Error('useCart must be used within a CartProvider');
    }
    return context;
};