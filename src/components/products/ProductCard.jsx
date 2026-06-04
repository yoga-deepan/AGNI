import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Heart, ShoppingCart, Star, Zap, Leaf, Shield } from 'lucide-react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { useCartStore } from '@/store/cartStore'
import { useWishlistStore } from '@/store/wishlistStore'

const PLACEHOLDER = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjMwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMzAwIiBoZWlnaHQ9IjMwMCIgZmlsbD0iIzJhMmEyYSIvPjx0ZXh0IHg9IjE1MCIgeT0iMTUwIiBmb250LXNpemU9IjQ4IiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBkeT0iMC4zZW0iIGZpbGw9IiM1NTUiPvCfjqY8L3RleHQ+PC9zdmc+'

export default function ProductCard({ product, index = 0 }) {
  const [imgError, setImgError] = useState(false)
  const addItem = useCartStore(s => s.addItem)
  const { toggle, isWishlisted } = useWishlistStore()
  const wishlisted = isWishlisted(product.id)

  const discount = product.mrp && product.mrp > product.offer_price
    ? Math.round(((product.mrp - product.offer_price) / product.mrp) * 100)
    : null

  const handleAddToCart = (e) => {
    e.preventDefault()
    if (!product.in_stock) return
    addItem(product)
    toast.success(`${product.name} added to cart!`, {
      icon: '🛒',
    })
  }

  const handleWishlist = (e) => {
    e.preventDefault()
    toggle(product)
    toast.success(wishlisted ? 'Removed from wishlist' : 'Added to wishlist!', {
      icon: wishlisted ? '💔' : '❤️',
    })
  }

  const soundColors = {
    low:    'bg-green-500',
    medium: 'bg-yellow-500',
    high:   'bg-red-500',
  }
  const soundLevel = product.sound_level?.toLowerCase() || 'medium'

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.3 }}
    >
      <Link to={`/product/${product.slug}`} className="product-card block">
        {/* Image */}
        <div className="relative aspect-square overflow-hidden bg-dark-700">
          <img
            src={imgError ? PLACEHOLDER : (product.image_url || product.images?.[0]?.url || PLACEHOLDER)}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            onError={() => setImgError(true)}
            loading="lazy"
          />

          {/* Badges overlay */}
          <div className="absolute top-2 left-2 flex flex-col gap-1">
            {discount && (
              <span className="bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-lg">
                {discount}% OFF
              </span>
            )}
            {product.is_bestseller && (
              <span className="bg-brand-500 text-dark-900 text-xs font-bold px-2 py-0.5 rounded-lg flex items-center gap-1">
                <Star className="w-3 h-3" /> Best Seller
              </span>
            )}
            {!product.in_stock && (
              <span className="bg-dark-900/80 text-gray-400 text-xs px-2 py-0.5 rounded-lg">
                Out of Stock
              </span>
            )}
          </div>

          {/* Wishlist */}
          <button
            onClick={handleWishlist}
            className={`absolute top-2 right-2 w-8 h-8 rounded-full flex items-center justify-center transition-all duration-200
              ${wishlisted
                ? 'bg-red-500 text-white'
                : 'bg-dark-900/60 text-gray-400 hover:bg-dark-900/80 hover:text-red-400'}`}
          >
            <Heart className="w-4 h-4" fill={wishlisted ? 'currentColor' : 'none'} />
          </button>

          {/* Stock warning */}
          {product.in_stock && product.stock_qty <= 10 && product.stock_qty > 0 && (
            <div className="absolute bottom-2 left-2 right-2 bg-orange-500/90 text-white text-xs text-center py-1 rounded-lg font-medium">
              Only {product.stock_qty} left!
            </div>
          )}
        </div>

        {/* Info */}
        <div className="p-3">
          {/* Tags */}
          <div className="flex flex-wrap gap-1 mb-2">
            {product.is_kids_safe && (
              <span className="badge-kids text-xs"><Shield className="w-2.5 h-2.5" /> Kids Safe</span>
            )}
            {product.is_green_cracker && (
              <span className="badge-green text-xs"><Leaf className="w-2.5 h-2.5" /> Green</span>
            )}
          </div>

          <h3 className="text-white font-medium text-sm leading-tight mb-1 line-clamp-2">
            {product.name}
          </h3>

          {/* Sound level */}
          <div className="flex items-center gap-1.5 mb-2">
            <span className="text-gray-500 text-xs">Sound:</span>
            <div className="flex items-end gap-0.5">
              {['low', 'medium', 'high'].map((level, i) => {
                const heights = ['h-2', 'h-3', 'h-4']
                const isActive = ['low', 'medium', 'high'].indexOf(soundLevel) >= i
                return (
                  <div
                    key={level}
                    className={`sound-bar w-1.5 ${heights[i]} ${
                      isActive ? soundColors[soundLevel] : 'bg-dark-600'
                    }`}
                  />
                )
              })}
            </div>
            <span className="text-gray-500 text-xs capitalize">{soundLevel}</span>
          </div>

          {/* Price */}
          <div className="flex items-baseline gap-2 mb-3">
            <span className="price-offer text-lg font-bold">₹{product.offer_price}</span>
            {product.mrp && product.mrp > product.offer_price && (
              <span className="price-mrp">₹{product.mrp}</span>
            )}
          </div>

          {/* Rating */}
          {product.rating > 0 && (
            <div className="flex items-center gap-1 mb-2">
              <div className="flex items-center gap-0.5">
                {[1,2,3,4,5].map(s => (
                  <Star
                    key={s}
                    className={`w-3 h-3 ${s <= Math.round(product.rating) ? 'text-brand-500 fill-brand-500' : 'text-gray-600'}`}
                  />
                ))}
              </div>
              <span className="text-gray-500 text-xs">({product.review_count || 0})</span>
            </div>
          )}

          {/* Add to Cart */}
          <button
            onClick={handleAddToCart}
            disabled={!product.in_stock}
            className={`w-full py-2 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-all duration-200
              ${product.in_stock
                ? 'bg-brand-500 hover:bg-brand-600 text-dark-900 active:scale-95'
                : 'bg-dark-700 text-gray-500 cursor-not-allowed'}`}
          >
            <ShoppingCart className="w-4 h-4" />
            {product.in_stock ? 'Add to Cart' : 'Out of Stock'}
          </button>
        </div>
      </Link>
    </motion.div>
  )
}
