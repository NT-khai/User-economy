import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { setCart, clearCart } from "../redux/action";
import { getCart, isLoggedIn } from "../api/cart";

const CartSync = () => {
  const dispatch = useDispatch();

  useEffect(() => {
    if (!isLoggedIn()) {
      dispatch(clearCart());
      return;
    }

    let cancelled = false;

    const loadCart = async () => {
      try {
        const data = await getCart();
        if (!cancelled) dispatch(setCart(data.items ?? []));
      } catch {
        if (!cancelled) dispatch(clearCart());
      }
    };

    loadCart();
    return () => {
      cancelled = true;
    };
  }, [dispatch]);

  return null;
};

export default CartSync;
