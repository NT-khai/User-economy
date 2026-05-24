export const setCart = (items) => ({
  type: "SET_CART",
  payload: items,
});

export const clearCart = () => ({
  type: "CLEAR_CART",
});

// Kept for compatibility — prefer API helpers in api/cart.js
export const addCart = (product) => ({
  type: "ADDITEM",
  payload: product,
});

export const delCart = (product) => ({
  type: "DELITEM",
  payload: product,
});
