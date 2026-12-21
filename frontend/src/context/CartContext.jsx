
import { createContext, useContext, useState, useEffect } from "react";
import { authFetch } from "../utils/auth";

const CartContext = createContext();

export const CartProvider = ({ children }) => {
    const BASEURL = import.meta.env.VITE_DJANGO_BASE_URL;

    const [cartItems, setCartItems] = useState([]);
    const [total, setTotal] = useState(0);

    // Fetch cart
    const fetchCart = async () => {
        try {
            const res = await authFetch(`${BASEURL}/api/cart/`);

            if (!res.ok) {
                const error = await res.json();
                console.error("Cart fetch error:", error);
                return;
            }

            const data = await res.json();

            setCartItems(data.items || []);
            setTotal(data.total || 0);

        } catch (error) {
            console.error("Error fetching cart:", error);
        }
    };

    useEffect(() => {
        if (localStorage.getItem("access_token")) {
            fetchCart();
        }
    }, []);

    // Add product
    const addToCart = async (productid) => {
        try {
            const res = await authFetch(`${BASEURL}/api/cart/add/`, {
                method: "POST",
                body: JSON.stringify({
                    product_id: productid,
                    quantity: 1
                }),
            });

            const data = await res.json();

            if (!res.ok) {
                console.error("Add cart error:", data);
                return;
            }

            await fetchCart();

        } catch (error) {
            console.error("Error adding to cart:", error);
        }
    };

    // Remove product
    const removeFromCart = async (itemId) => {
        try {
            const res = await authFetch(`${BASEURL}/api/cart/remove/`, {
                method: "POST",
                body: JSON.stringify({ item_id: itemId }),
            });

            const data = await res.json();

            if (!res.ok) {
                console.error("Remove cart error:", data);
                return;
            }

            await fetchCart();

        } catch (error) {
            console.error("Error removing from cart:", error);
        }
    };

    // Update quantity
    const updateQuantity = async (itemId, quantity) => {
        if (quantity < 1) {
            await removeFromCart(itemId);
            return;
        }

        try {
            const res = await authFetch(`${BASEURL}/api/cart/update/`, {
                method: "POST",
                body: JSON.stringify({
                    item_id: itemId,
                    quantity: quantity
                }),
            });

            const data = await res.json();

            if (!res.ok) {
                console.error("Update cart error:", data);
                return;
            }

            await fetchCart();

        } catch (error) {
            console.error("Error updating quantity:", error);
        }
    };

    const clearCart = () => {
        setCartItems([]);
        setTotal(0);
    };

    return (
        <CartContext.Provider
            value={{
                cartItems,
                total,
                addToCart,
                removeFromCart,
                updateQuantity,
                clearCart
            }}
        >
            {children}
        </CartContext.Provider>
    );
};

export const useCart = () => useContext(CartContext);



