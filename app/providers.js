"use client";
import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { getUser, isLoggedIn, syncUser } from "./lib/auth";
import { getCart, addToCart, updateCartItem, removeCartItem, clearCart, selectCartItem, refreshPrices as fetchCartPrices } from "./lib/cart";
import { countUnread } from "./lib/notifications";

const AppContext = createContext(null);
export const useApp = () => useContext(AppContext);

const EMPTY_CART = { id: 0, items: [], total: 0, itemCount: 0 };

export default function Providers({ children }) {
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [cart, setCart] = useState(EMPTY_CART);
  const [unread, setUnread] = useState(0);
  const [cartAdds, setCartAdds] = useState(0); // goes up on each add, so the cart can react

  const refreshUnread = useCallback(async () => {
    try {
      setUnread(isLoggedIn() ? await countUnread() : 0);
    } catch {
      setUnread(0); // the badge is optional, so stay quiet
    }
  }, []);

  const refreshUser = useCallback(() => {
    setUser(isLoggedIn() ? getUser() : null);
  }, []);

  const refreshCart = useCallback(async () => {
    if (!isLoggedIn()) {
      setCart(EMPTY_CART);
      return;
    }
    try {
      const data = await getCart();
      setCart(data && data.items ? data : EMPTY_CART);
    } catch {
      setCart(EMPTY_CART);
    }
  }, []);

  const refreshPrices = useCallback(async () => {
    if (!isLoggedIn()) return;
    try {
      setCart(await fetchCartPrices());
    } catch {
      // keep the saved prices; checkout checks them again
    }
  }, []);

  useEffect(() => {
    // Runs after the effect, so the first render is not interrupted
    Promise.resolve()
      .then(() => {
        refreshUser();
        refreshCart();
        setAuthReady(true);
        return syncUser();
      })
      .then(() => { refreshUser(); refreshCart(); })
      .catch(() => {});

    function onStorage(e) {
      if (e.key === "kiritopaws_user") {
        refreshUser();
        refreshCart();
      }
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [refreshUser, refreshCart]);

  async function add(productId, qty = 1) {
    const data = await addToCart(Number(productId), Number(qty));
    setCart(data && data.items ? data : EMPTY_CART);
    setCartAdds((n) => n + 1);
  }

  async function setQty(productId, qty) {
    if (qty < 1) return;
    const data = await updateCartItem(Number(productId), Number(qty));
    setCart(data && data.items ? data : EMPTY_CART);
  }

  async function remove(productId) {
    const data = await removeCartItem(Number(productId));
    setCart(data && data.items ? data : EMPTY_CART);
  }

  async function select(productId, selected) {
    setCart(await selectCartItem(productId, selected));
  }

  async function clear() {
    await clearCart();
    setCart(EMPTY_CART);
  }

  return (
    <AppContext.Provider
      value={{
        user,
        authReady,
        unread,
        refreshUnread,
        refreshUser,
        refreshCart,
        refreshPrices,
        cart: cart?.items || [],
        cartItems: cart?.items || [],
        selectedItems: cart?.selectedItems || [],
        selectItem: select,
        cartCount: cart?.itemCount || 0,
        cartTotal: cart?.total || 0,
        cartAdds,
        addToCart: add,
        setQty,
        removeFromCart: remove,
        clearCart: clear,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}