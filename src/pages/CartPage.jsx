import { Link, useNavigate } from 'react-router-dom'
import { ShoppingCart, Trash2, Plus, Minus, Tag, Truck, ArrowRight, ShoppingBag } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import toast from 'react-hot-toast'
import { useState } from 'react'
import { useCartStore } from '@/store/cartStore'
import { useAuthStore } from '@/store/authStore'

const PLACEHOLDER = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iODAiIGhlaWdodD0iODAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHJlY3Qgd2lkdGg9IjgwIiBoZWlnaHQ9IjgwIiBmaWxsPSIjMmEyYTJhIi8+PC9zdmc+'

export default function CartPage() {
  const navigate = useNavigate()
  const { items, updateQty, removeItem, subtotal, discount, deliveryCharge,
          grandTotal, savingsOnMrp, coupon, applyCoupon, removeCoupon, itemCount } = useCartStore()
  const { isLoggedIn } = useAuthStore()
  const [couponCode, setCouponCode] = useState('')
  const [couponLoading, setCouponLoading] = useState(false)

  const handleCoupon = async () => {
    if (!couponCode.trim()) return
    setCouponLoading(true)
    try {
      await applyCoupon(couponCode)
      toast.success('Coupon applied! 🎉')
    } catch (err) {
      toast.error(err.message)
    } finally {
      setCouponLoading(false)
    }
  }

  const handleCheckout = () => {
    if (!isLoggedIn()) navigate('/login?redirect=/checkout')
    else navigate('/checkout')
  }

  if (items.length === 0) return (
    <div className="max-w-2xl mx-auto px-4 py-20 text-center">
      <div className="text-8xl mb-6">🛒</div>
      <h1 className="font-display text-3xl font-bold text-white mb-3">Your cart is empty</h1>
      <p className="text-gray-400 mb-8">Add some crackers to light up your celebration!</p>
      <Link to="/shop" className="btn-primary text-lg px-8 py-4">
        <ShoppingBag className="w-5 h-5" /> Browse Products
      </Link>
    </div>
  )

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="font-display text-3xl font-bold text-white mb-6 flex items-center gap-3">
        <ShoppingCart className="w-8 h-8 text-brand-500" /> My Cart
        <span className="text-lg text-gray-400 font-normal">({itemCount()} items)</span>
      </h1>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Items */}
        <div className="lg:col-span-2 space-y-3">
          <AnimatePresence>
            {items.map(({ product, quantity }) => (
              <motion.div key={product.id} layout exit={{ opacity: 0, height: 0 }}
                className="card p-4 flex gap-4">
                <Link to={`/product/${product.slug}`} className="w-20 h-20 rounded-xl overflow-hidden bg-dark-700 shrink-0">
                  <img src={product.image_url || product.images?.[0]?.url || PLACEHOLDER}
                    alt={product.name} className="w-full h-full object-cover"
                    onError={e => { e.target.src = PLACEHOLDER }} />
                </Link>
                <div className="flex-1 min-w-0">
                  <Link to={`/product/${product.slug}`}>
                    <h3 className="text-white font-medium hover:text-brand-400 transition-colors line-clamp-2">{product.name}</h3>
                  </Link>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="text-brand-500 font-bold">₹{product.offer_price}</span>
                    {product.mrp > product.offer_price && <span className="text-gray-500 text-sm line-through">₹{product.mrp}</span>}
                  </div>
                  <div className="flex items-center justify-between mt-3">
                    <div className="flex items-center gap-1 bg-dark-700 rounded-xl p-1 border border-white/10">
                      <button onClick={() => updateQty(product.id, quantity - 1)}
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:text-white hover:bg-dark-600 transition-colors">
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-10 text-center text-white font-bold">{quantity}</span>
                      <button onClick={() => updateQty(product.id, quantity + 1)}
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:text-white hover:bg-dark-600 transition-colors">
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-white font-bold">₹{(product.offer_price * quantity).toFixed(0)}</span>
                      <button onClick={() => { removeItem(product.id); toast.success('Removed from cart') }}
                        className="text-gray-500 hover:text-red-400 transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Summary */}
        <div className="space-y-4">
          {/* Coupon */}
          <div className="card p-4">
            <h3 className="font-semibold text-white flex items-center gap-2 mb-3">
              <Tag className="w-4 h-4 text-brand-500" /> Coupon Code
            </h3>
            {coupon ? (
              <div className="flex items-center justify-between p-3 bg-green-500/10 border border-green-500/20 rounded-xl">
                <div>
                  <p className="text-green-400 font-bold">{coupon.code}</p>
                  <p className="text-green-300 text-xs">−₹{discount().toFixed(0)} saved</p>
                </div>
                <button onClick={removeCoupon} className="text-gray-500 hover:text-red-400 text-xs">Remove</button>
              </div>
            ) : (
              <div className="flex gap-2">
                <input value={couponCode} onChange={e => setCouponCode(e.target.value.toUpperCase())}
                  placeholder="Enter code" className="input py-2 text-sm flex-1" />
                <button onClick={handleCoupon} disabled={couponLoading}
                  className="btn-secondary py-2 px-3 text-sm shrink-0">
                  {couponLoading ? '...' : 'Apply'}
                </button>
              </div>
            )}
          </div>

          {/* Price breakdown */}
          <div className="card p-4 space-y-3">
            <h3 className="font-semibold text-white">Price Details</h3>
            {savingsOnMrp() > 0 && (
              <div className="flex items-center gap-2 bg-green-500/10 border border-green-500/20 rounded-xl px-3 py-2">
                <span className="text-green-400 text-sm font-medium">🎉 You save ₹{savingsOnMrp().toFixed(0)}!</span>
              </div>
            )}
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-gray-400">
                <span>Subtotal ({itemCount()} items)</span>
                <span>₹{subtotal().toFixed(0)}</span>
              </div>
              {coupon && (
                <div className="flex justify-between text-green-400">
                  <span>Coupon Discount</span><span>−₹{discount().toFixed(0)}</span>
                </div>
              )}
              <div className="flex justify-between text-gray-400">
                <span className="flex items-center gap-1"><Truck className="w-3.5 h-3.5" /> Delivery</span>
                <span className={deliveryCharge === 0 ? 'text-green-400' : ''}>{deliveryCharge === 0 ? 'FREE' : `₹${deliveryCharge}`}</span>
              </div>
              {deliveryCharge > 0 && (
                <p className="text-xs text-gray-500">Add ₹{(500 - subtotal()).toFixed(0)} more for free delivery</p>
              )}
              <div className="flex justify-between text-white font-bold text-base border-t border-white/10 pt-2">
                <span>Grand Total</span>
                <span className="text-brand-500 text-xl">₹{grandTotal().toFixed(0)}</span>
              </div>
            </div>
            <button onClick={handleCheckout} className="btn-primary w-full py-4 text-base">
              Checkout <ArrowRight className="w-5 h-5" />
            </button>
            <Link to="/shop" className="block text-center text-gray-400 hover:text-brand-400 text-sm transition-colors">
              ← Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
