import { Fragment } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { X, ShoppingCart, Trash2, Plus, Minus, Tag, Truck } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useCartStore } from '@/store/cartStore'
import { useAuthStore } from '@/store/authStore'

const PLACEHOLDER = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iODAiIGhlaWdodD0iODAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHJlY3Qgd2lkdGg9IjgwIiBoZWlnaHQ9IjgwIiBmaWxsPSIjMmEyYTJhIi8+PHRleHQgeD0iNDAiIHk9IjQwIiBmb250LXNpemU9IjI0IiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBkeT0iMC4zZW0iIGZpbGw9IiM1NTUiPvCfjqY8L3RleHQ+PC9zdmc+'

export default function CartDrawer() {
  const navigate  = useNavigate()
  const { cartOpen, closeCart, items, updateQty, removeItem, subtotal,
          discount, deliveryCharge, grandTotal, savingsOnMrp, coupon, itemCount } = useCartStore()
  const { isLoggedIn } = useAuthStore()

  const handleCheckout = () => {
    closeCart()
    if (!isLoggedIn()) {
      navigate('/login?redirect=/checkout')
    } else {
      navigate('/checkout')
    }
  }

  return (
    <AnimatePresence>
      {cartOpen && (
        <Fragment>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 z-40 backdrop-blur-sm"
            onClick={closeCart}
          />

          {/* Drawer */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 300 }}
            className="fixed right-0 top-0 h-full w-full max-w-md bg-dark-800 z-50 flex flex-col shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-5 border-b border-white/10">
              <div className="flex items-center gap-2">
                <ShoppingCart className="w-5 h-5 text-brand-500" />
                <h2 className="font-display text-xl font-bold text-white">My Cart</h2>
                {itemCount() > 0 && (
                  <span className="bg-brand-500 text-dark-900 text-xs font-bold px-2 py-0.5 rounded-full">
                    {itemCount()}
                  </span>
                )}
              </div>
              <button onClick={closeCart} className="btn-ghost p-2">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto">
              {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full gap-4 text-center px-6">
                  <div className="text-6xl">🛒</div>
                  <h3 className="text-xl font-semibold text-white">Your cart is empty</h3>
                  <p className="text-gray-400 text-sm">Add some crackers to light up your Diwali!</p>
                  <button onClick={() => { closeCart(); navigate('/shop') }} className="btn-primary">
                    Browse Products
                  </button>
                </div>
              ) : (
                <div className="p-4 space-y-3">
                  {items.map(({ product, quantity }) => (
                    <motion.div
                      key={product.id}
                      layout
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="flex gap-3 bg-dark-700 rounded-xl p-3"
                    >
                      <Link
                        to={`/product/${product.slug}`}
                        onClick={closeCart}
                        className="w-16 h-16 rounded-lg overflow-hidden shrink-0 bg-dark-600"
                      >
                        <img
                          src={product.image_url || product.images?.[0]?.url || PLACEHOLDER}
                          alt={product.name}
                          className="w-full h-full object-cover"
                          onError={e => { e.target.src = PLACEHOLDER }}
                        />
                      </Link>

                      <div className="flex-1 min-w-0">
                        <Link to={`/product/${product.slug}`} onClick={closeCart}>
                          <h4 className="text-sm font-medium text-white truncate hover:text-brand-400 transition-colors">
                            {product.name}
                          </h4>
                        </Link>
                        <div className="flex items-baseline gap-2 mt-0.5">
                          <span className="text-brand-500 font-bold text-sm">₹{product.offer_price}</span>
                          {product.mrp > product.offer_price && (
                            <span className="text-gray-500 line-through text-xs">₹{product.mrp}</span>
                          )}
                        </div>

                        <div className="flex items-center justify-between mt-2">
                          {/* Qty controls */}
                          <div className="flex items-center gap-1 bg-dark-800 rounded-lg p-0.5">
                            <button
                              onClick={() => updateQty(product.id, quantity - 1)}
                              className="w-7 h-7 rounded-md flex items-center justify-center text-gray-400 hover:text-white hover:bg-dark-600 transition-colors"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="w-8 text-center text-sm font-medium text-white">{quantity}</span>
                            <button
                              onClick={() => updateQty(product.id, quantity + 1)}
                              className="w-7 h-7 rounded-md flex items-center justify-center text-gray-400 hover:text-white hover:bg-dark-600 transition-colors"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-white">
                              ₹{(product.offer_price * quantity).toFixed(0)}
                            </span>
                            <button
                              onClick={() => removeItem(product.id)}
                              className="text-gray-500 hover:text-red-400 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer / Summary */}
            {items.length > 0 && (
              <div className="border-t border-white/10 p-5 space-y-3">
                {/* Savings */}
                {savingsOnMrp() > 0 && (
                  <div className="flex items-center gap-2 bg-green-500/10 border border-green-500/20 rounded-xl px-3 py-2">
                    <Tag className="w-4 h-4 text-green-400" />
                    <span className="text-green-400 text-sm font-medium">
                      You save ₹{savingsOnMrp().toFixed(0)} on this order!
                    </span>
                  </div>
                )}

                {/* Price Breakdown */}
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between text-gray-400">
                    <span>Subtotal ({itemCount()} items)</span>
                    <span>₹{subtotal().toFixed(0)}</span>
                  </div>
                  {coupon && (
                    <div className="flex justify-between text-green-400">
                      <span>Coupon ({coupon.code})</span>
                      <span>−₹{discount().toFixed(0)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-gray-400">
                    <span className="flex items-center gap-1">
                      <Truck className="w-4 h-4" /> Delivery
                    </span>
                    <span className={deliveryCharge === 0 ? 'text-green-400' : ''}>
                      {deliveryCharge === 0 ? 'FREE' : `₹${deliveryCharge}`}
                    </span>
                  </div>
                  {deliveryCharge > 0 && (
                    <p className="text-xs text-gray-500">
                      Add ₹{(500 - subtotal()).toFixed(0)} more for free delivery
                    </p>
                  )}
                  <div className="flex justify-between text-white font-bold text-base border-t border-white/10 pt-2">
                    <span>Grand Total</span>
                    <span className="text-brand-500">₹{grandTotal().toFixed(0)}</span>
                  </div>
                </div>

                {/* Actions */}
                <button onClick={handleCheckout} className="btn-primary w-full">
                  Proceed to Checkout →
                </button>
                <Link
                  to="/cart"
                  onClick={closeCart}
                  className="block text-center text-sm text-gray-400 hover:text-brand-400 transition-colors"
                >
                  View Full Cart
                </Link>
              </div>
            )}
          </motion.div>
        </Fragment>
      )}
    </AnimatePresence>
  )
}
