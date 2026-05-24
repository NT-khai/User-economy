const API_URL = "http://localhost:3000";

const cartFetch = async (url, options = {}) => {
  const response = await fetch(`${API_URL}${url}`, {
    ...options,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const message = Array.isArray(data.message)
      ? data.message.join(", ")
      : data.message || "Cart request failed";
    throw new Error(message);
  }

  return data;
};

export const isLoggedIn = () => localStorage.getItem("isLoggedIn") === "true";

export const getCart = () => cartFetch("/cart");

export const addCartItem = (productId, qty = 1) =>
  cartFetch("/cart/items", {
    method: "POST",
    body: JSON.stringify({ product_id: productId, qty }),
  });

export const decrementCartItem = (productId) =>
  cartFetch(`/cart/items/${productId}/decrement`, {
    method: "PATCH",
  });

export const removeCartItem = (productId) =>
  cartFetch(`/cart/items/${productId}`, {
    method: "DELETE",
  });
