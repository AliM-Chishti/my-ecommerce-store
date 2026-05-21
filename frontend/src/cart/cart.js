import { isValidMongoObjectId } from '../utils/mongoId'

/** Keep in sync with `backend/constants/shipping.js`. */
export const CHECKOUT_FREE_SHIPPING_AT = 1000
export const CHECKOUT_FLAT_SHIPPING = 200

export function shippingFromSubtotal(subtotal) {
  const s = Number(subtotal) || 0
  return s >= CHECKOUT_FREE_SHIPPING_AT ? 0 : CHECKOUT_FLAT_SHIPPING
}

function rowKey(x) {
  return x?.cartLineId || x?.productId
}

/** Stable cart row id: Mongo `productId`, or `productId::variant` when a size/variant is chosen. */
export function makeCartLineId(productId, variantKey) {
  const pid = String(productId || '')
  const vk = String(variantKey ?? '').trim()
  return vk ? `${pid}::${vk}` : pid
}

export function normalizeCartItem(item) {
  if (!item) return null
  const productId = String(item._id ?? item.id ?? item.product ?? item.productId ?? '')
  if (!productId || !isValidMongoObjectId(productId)) return null

  const variantKey = String(item.variantKey ?? item.size ?? '').trim()
  const cartLineId = makeCartLineId(productId, variantKey)
  const baseName = String(item.name ?? '').trim()
  const displayName =
    variantKey && !baseName.toLowerCase().includes(variantKey.toLowerCase())
      ? `${baseName} (${variantKey})`
      : baseName

  return {
    cartLineId,
    productId,
    variantKey,
    name: displayName || baseName,
    price: Number(item.price ?? 0),
    imageUrl: String(item.imageUrl ?? item.image ?? ''),
    qty: Math.max(1, Number.parseInt(item.qty ?? 1, 10) || 1),
  }
}

export function addToCart(cart, item) {
  const normalized = normalizeCartItem(item)
  if (!normalized) return cart
  const next = Array.isArray(cart) ? [...cart] : []
  const idx = next.findIndex((x) => rowKey(x) === normalized.cartLineId)
  if (idx >= 0) {
    next[idx] = { ...next[idx], qty: next[idx].qty + normalized.qty }
    return next
  }
  next.push(normalized)
  return next
}

export function removeFromCart(cart, cartLineId) {
  const id = String(cartLineId ?? '')
  return Array.isArray(cart) ? cart.filter((x) => rowKey(x) !== id) : []
}

export function setQty(cart, cartLineId, qty) {
  const q = Math.max(1, Number.parseInt(qty, 10) || 1)
  const next = Array.isArray(cart) ? [...cart] : []
  const id = String(cartLineId ?? '')
  const idx = next.findIndex((x) => rowKey(x) === id)
  if (idx === -1) return next
  next[idx] = { ...next[idx], qty: q }
  return next
}

export function cartTotals(cart) {
  const items = Array.isArray(cart) ? cart : []
  const itemsCount = items.reduce((sum, it) => sum + (Number(it?.qty) || 0), 0)
  const subtotal = items.reduce((sum, it) => sum + (Number(it?.price) || 0) * (Number(it?.qty) || 0), 0)
  const shippingPrice = shippingFromSubtotal(subtotal)
  const total = subtotal + shippingPrice
  return { itemsCount, subtotal, shippingPrice, total }
}
