import { useEffect, useMemo, useState } from 'react'
import { CartContext } from './cartContext'

const CART_KEY = 'ficlo_cart'

function readCart() {
  try {
    const stored = localStorage.getItem(CART_KEY)
    if (!stored) return []

    const parsed = JSON.parse(stored)
    if (!Array.isArray(parsed)) return []

    return parsed.filter(
      (item) =>
        item?.product?.id &&
        Number.isFinite(item.product.stock) &&
        item.product.stock >= 0 &&
        Number.isInteger(item.quantity) &&
        item.quantity > 0 &&
        (item.product.stock === 0 || item.quantity <= item.product.stock)
    )
  } catch (error) {
    console.error('Keranjang tersimpan tidak dapat dibaca.', error)
    return []
  }
}

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState(readCart)

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cartItems))
    } catch (error) {
      console.error('Keranjang tidak dapat disimpan di perangkat ini.', error)
    }
  }, [cartItems])

  const value = useMemo(() => {
    const itemCount = cartItems.reduce((total, item) => total + item.quantity, 0)
    const subtotal = cartItems.reduce(
      (total, item) =>
        total +
        (item.product.stock > 0 ? item.product.price * item.quantity : 0),
      0
    )

    return {
      cartItems,
      itemCount,
      subtotal,
      addItem(product, quantity = 1) {
        if (product.stock <= 0 || !Number.isInteger(quantity) || quantity < 1) {
          return false
        }

        setCartItems((current) => {
          const existing = current.find((item) => item.product.id === product.id)
          if (!existing) {
            return [...current, { product, quantity: Math.min(quantity, product.stock) }]
          }

          return current.map((item) =>
            item.product.id === product.id
              ? {
                  product,
                  quantity: Math.min(item.quantity + quantity, product.stock),
                }
              : item
          )
        })
        return true
      },
      updateQuantity(productId, quantity) {
        if (!Number.isInteger(quantity)) return

        setCartItems((current) =>
          current.map((item) =>
            item.product.id === productId
              && item.product.stock > 0
              ? {
                  ...item,
                  quantity: Math.min(Math.max(quantity, 1), item.product.stock),
                }
              : item
          )
        )
      },
      removeItem(productId) {
        setCartItems((current) =>
          current.filter((item) => item.product.id !== productId)
        )
      },
      clearCart() {
        setCartItems([])
      },
    }
  }, [cartItems])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}
