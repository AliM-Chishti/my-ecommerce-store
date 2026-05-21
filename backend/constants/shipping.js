/** Keep in sync with `frontend/src/cart/cart.js` (CHECKOUT_* constants). */
const FREE_SHIPPING_THRESHOLD_PKR = 1000
const FLAT_SHIPPING_PKR = 200

function computeShipping(itemsSubtotal) {
  const sub = Number(itemsSubtotal) || 0
  return sub >= FREE_SHIPPING_THRESHOLD_PKR ? 0 : FLAT_SHIPPING_PKR
}

module.exports = {
  FREE_SHIPPING_THRESHOLD_PKR,
  FLAT_SHIPPING_PKR,
  computeShipping,
}
