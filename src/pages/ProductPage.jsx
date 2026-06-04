import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import {
  ShoppingCart, Heart, Share2, Shield, Leaf, Star,
  Minus, Plus, Truck, RotateCcw, AlertTriangle, ChevronLeft
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import toast from 'react-hot-toast'
import { Helmet } from 'react-helmet-async'
import { supabase } from '@/lib/supabase'
import { useCartStore } from '@/store/cartStore'
import { useWishlistStore } from '@/store/wishlistStore'
import ProductCard from '@/components/products/ProductCard'

const PLACEHOLDER = '/placeholder-product.jpg'

export default function ProductPage() {
  const { slug }   = useParams()
  const navigate   = useNavigate()
  const [product, setProduct]         = useState(null)
  const [related, setRelated]         = useState([])
  const [loading, setLoading]         = useState(true)
  const [qty, setQty]                 = useState(1)
  const [activeImg, setActiveImg]     = useState(0)
  const [tab, setTab]                 = useState('description')

  const addItem = useCartStore(s => s.addItem)
  const { toggle, isWishlisted } = useWishlistStore()
  const addRecentlyViewed = useWishlistStore(s => s.addRecentlyViewed)

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true)
      const { data, error } = await supabase
        .from('products')
        .select('*, product_images(url, is_primary), categories(name, slug)')
        .eq('slug', slug)
        .single()

      if (error || !data) { navigate('/shop', { replace: true }); return }
      setProduct(data)
      addRecentlyViewed(data)

      // Fetch related
      if (data.category_id) {
        const { data: rel } = await supabase
          .from('products')
          .select('*, product_images(url)')
          .eq('category_id', data.category_id)
          .eq('is_active', true)
          .neq('id', data.id)
          .limit(5)
        setRelated(rel || [])
      }
      setLoading(false)
    }
    fetchProduct()
  }, [slug])

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid md:grid-cols-2 gap-8">
          <div className="shimmer aspect-square rounded-2xl" />
          <div className="space-y-4">
            <div className="shimmer h-8 rounded w-3/4" />
            <div className="shimmer h-6 rounded w-1/2" />
            <div className="shimmer h-4 rounded w-full" />
            <div className="shimmer h-4 rounded w-2/3" />
            <div className="shimmer h-12 rounded" />
          </div>
        </div>
      </div>
    )
  }

  if (!product) return null

  const images = product.product_images?.length > 0
    ? product.product_images.map(i => i.url)
    : [PLACEHOLDER]

  const discount = product.mrp > product.offer_price
    ? Math.round(((product.mrp - product.offer_price) / product.mrp) * 100)
    : null

  const wishlisted = isWishlisted(product.id)

  const handleAddToCart = () => {
    addItem(product, qty)
    toast.success(`${qty}x ${product.name} added!`, { icon: '🛒' })
  }

  const handleBuyNow = () => {
    addItem(product, qty)
    navigate('/checkout')
  }

  const soundConfig = {
    low:    { bars: 1, color: 'bg-green-500',  label: 'Low',    desc: 'Gentle sounds, great for neighbourhoods' },
    medium: { bars: 2, color: 'bg-yellow-500', label: 'Medium', desc: 'Moderate sound levels' },
    high:   { bars: 3, color: 'bg-red-500',    label: 'High',   desc: 'Loud — use in open areas' },
  }
  const sound = soundConfig[(product.sound_level || 'medium').toLowerCase()]

  return (
    <>
      <Helmet>
        <title>{product.name} — SivaCrackers</title>
        <meta name="description" content={product.description?.slice(0, 160)} />
      </Helmet>

      <div className="max-w-7xl mx-auto px-4 py-6 md:py-10">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-gray-500 mb-6">
          <Link to="/" className="hover:text-brand-400 transition-colors">Home</Link>
          <span>/</span>
          <Link to="/shop" className="hover:text-brand-400 transition-colors">Shop</Link>
          {product.categories && (
            <>
              <span>/</span>
              <Link to={`/shop/${product.categories.slug}`} className="hover:text-brand-400 transition-colors capitalize">
                {product.categories.name}
              </Link>
            </>
          )}
          <span>/</span>
          <span className="text-white truncate max-w-xs">{product.name}</span>
        </div>

        <div className="grid md:grid-cols-2 gap-8 lg:gap-12 mb-16">
          {/* Image Gallery */}
          <div className="space-y-3">
            <motion.div
              key={activeImg}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="relative aspect-square rounded-2xl overflow-hidden bg-dark-800 border border-white/5"
            >
              <img
                src={images[activeImg] || PLACEHOLDER}
                alt={product.name}
                className="w-full h-full object-cover"
                onError={e => { e.target.src = PLACEHOLDER }}
              />
              {discount && (
                <div className="absolute top-4 left-4 bg-red-500 text-white text-sm font-bold px-3 py-1 rounded-xl">
                  {discount}% OFF
                </div>
              )}
              {!product.in_stock && (
                <div className="absolute inset-0 bg-black/70 flex items-center justify-center">
                  <span className="text-white text-2xl font-bold bg-dark-900/80 px-6 py-3 rounded-xl">
                    Out of Stock
                  </span>
                </div>
              )}
            </motion.div>

            {/* Thumbnails */}
            {images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto no-scrollbar">
                {images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImg(i)}
                    className={`w-16 h-16 rounded-xl overflow-hidden border-2 shrink-0 transition-all ${
                      activeImg === i ? 'border-brand-500' : 'border-white/10 hover:border-white/30'
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="space-y-5">
            {/* Category & Badges */}
            <div className="flex flex-wrap gap-2">
              {product.categories && (
                <Link to={`/shop/${product.categories.slug}`}
                  className="badge bg-brand-500/10 text-brand-400 border border-brand-500/20 text-xs hover:bg-brand-500/20 transition-colors">
                  {product.categories.name}
                </Link>
              )}
              {product.is_bestseller && <span className="badge-fire text-xs">⭐ Best Seller</span>}
              {product.is_kids_safe  && <span className="badge-kids text-xs"><Shield className="w-3 h-3" /> Kids Safe</span>}
              {product.is_green_cracker && <span className="badge-green text-xs"><Leaf className="w-3 h-3" /> Green Cracker</span>}
            </div>

            <h1 className="font-display text-2xl md:text-3xl font-bold text-white leading-tight">
              {product.name}
            </h1>

            {/* Rating */}
            {product.rating > 0 && (
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1">
                  {[1,2,3,4,5].map(s => (
                    <Star key={s} className={`w-4 h-4 ${s <= product.rating ? 'text-brand-500 fill-brand-500' : 'text-gray-600'}`} />
                  ))}
                </div>
                <span className="text-brand-500 font-semibold">{product.rating}</span>
                <span className="text-gray-500 text-sm">({product.review_count} reviews)</span>
              </div>
            )}

            {/* Price */}
            <div className="flex items-baseline gap-3">
              <span className="text-4xl font-display font-bold text-brand-500">₹{product.offer_price}</span>
              {product.mrp > product.offer_price && (
                <>
                  <span className="text-xl text-gray-500 line-through">₹{product.mrp}</span>
                  <span className="bg-green-500/20 text-green-400 text-sm font-semibold px-2 py-0.5 rounded-lg border border-green-500/30">
                    Save ₹{product.mrp - product.offer_price}
                  </span>
                </>
              )}
            </div>

            {/* Sound Level */}
            <div className="flex items-center gap-3 p-4 bg-dark-700 rounded-xl border border-white/5">
              <div className="flex items-end gap-1">
                {[1,2,3].map(b => (
                  <div key={b} className={`sound-bar ${b <= sound.bars ? sound.color : 'bg-dark-600'}`}
                    style={{ height: b === 1 ? '8px' : b === 2 ? '12px' : '16px' }} />
                ))}
              </div>
              <div>
                <p className="text-white text-sm font-semibold">Sound Level: {sound.label}</p>
                <p className="text-gray-500 text-xs">{sound.desc}</p>
              </div>
            </div>

            {/* Stock */}
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${product.in_stock ? 'bg-green-500' : 'bg-red-500'}`} />
              <span className={`text-sm font-medium ${product.in_stock ? 'text-green-400' : 'text-red-400'}`}>
                {product.in_stock
                  ? product.stock_qty <= 10 ? `Only ${product.stock_qty} left in stock!` : 'In Stock'
                  : 'Out of Stock'}
              </span>
            </div>

            {/* Quantity */}
            {product.in_stock && (
              <div className="flex items-center gap-4">
                <span className="text-gray-400 text-sm">Quantity:</span>
                <div className="flex items-center gap-2 bg-dark-700 rounded-xl p-1 border border-white/10">
                  <button
                    onClick={() => setQty(q => Math.max(1, q - 1))}
                    className="w-9 h-9 rounded-lg flex items-center justify-center text-gray-400 hover:text-white hover:bg-dark-600 transition-colors"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-12 text-center font-bold text-white text-lg">{qty}</span>
                  <button
                    onClick={() => setQty(q => Math.min(product.stock_qty || 99, q + 1))}
                    className="w-9 h-9 rounded-lg flex items-center justify-center text-gray-400 hover:text-white hover:bg-dark-600 transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                <span className="text-gray-500 text-sm">Total: <span className="text-brand-500 font-bold">₹{(product.offer_price * qty).toFixed(0)}</span></span>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={handleAddToCart}
                disabled={!product.in_stock}
                className="btn-primary flex-1 py-4 text-base disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ShoppingCart className="w-5 h-5" /> Add to Cart
              </button>
              <button
                onClick={handleBuyNow}
                disabled={!product.in_stock}
                className="btn-secondary flex-1 py-4 text-base disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Buy Now →
              </button>
            </div>

            {/* Wishlist & Share */}
            <div className="flex gap-3">
              <button
                onClick={() => toggle(product)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-sm font-medium transition-all ${
                  wishlisted
                    ? 'border-red-500/40 bg-red-500/10 text-red-400'
                    : 'border-white/10 text-gray-400 hover:border-white/30 hover:text-white'
                }`}
              >
                <Heart className="w-4 h-4" fill={wishlisted ? 'currentColor' : 'none'} />
                {wishlisted ? 'Wishlisted' : 'Wishlist'}
              </button>
              <button
                onClick={() => { navigator.clipboard.writeText(window.location.href); toast.success('Link copied!') }}
                className="flex items-center gap-2 px-4 py-2 rounded-xl border border-white/10 text-gray-400 hover:border-white/30 hover:text-white text-sm font-medium transition-all"
              >
                <Share2 className="w-4 h-4" /> Share
              </button>
            </div>

            {/* Delivery Info */}
            <div className="grid grid-cols-2 gap-3">
              <div className="flex items-center gap-3 p-3 bg-dark-700 rounded-xl border border-white/5">
                <Truck className="w-5 h-5 text-brand-500 shrink-0" />
                <div>
                  <p className="text-white text-xs font-semibold">Free Delivery</p>
                  <p className="text-gray-500 text-xs">On orders ₹500+</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 bg-dark-700 rounded-xl border border-white/5">
                <RotateCcw className="w-5 h-5 text-brand-500 shrink-0" />
                <div>
                  <p className="text-white text-xs font-semibold">Easy Returns</p>
                  <p className="text-gray-500 text-xs">7-day return policy</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="card overflow-hidden mb-12">
          <div className="flex border-b border-white/10">
            {[
              { key: 'description', label: 'Description' },
              { key: 'safety', label: '⚠️ Safety Info' },
              { key: 'specifications', label: 'Specifications' },
            ].map(t => (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={`px-6 py-4 text-sm font-medium transition-colors border-b-2 ${
                  tab === t.key
                    ? 'text-brand-500 border-brand-500'
                    : 'text-gray-400 border-transparent hover:text-white'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <div className="p-6">
            {tab === 'description' && (
              <div className="text-gray-300 leading-relaxed space-y-3">
                {product.description
                  ? <p>{product.description}</p>
                  : <p>Premium quality {product.name} sourced directly from Sivakasi, Tamil Nadu — India's fireworks capital. Each piece is manufactured under strict quality control for a vibrant, safe, and memorable celebration.</p>
                }
              </div>
            )}
            {tab === 'safety' && (
              <div className="space-y-4">
                <div className="flex items-start gap-3 p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-xl">
                  <AlertTriangle className="w-5 h-5 text-yellow-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-yellow-300 font-semibold mb-2">⚠️ Safety First!</p>
                    <ul className="text-gray-300 text-sm space-y-1 list-disc list-inside">
                      <li>Always supervise children when using crackers</li>
                      <li>Use in open areas away from buildings and trees</li>
                      <li>Keep a bucket of water nearby at all times</li>
                      <li>Never hold crackers in hand while lighting</li>
                      <li>Store in a cool, dry place away from heat</li>
                      <li>Follow all local noise and pollution guidelines</li>
                      <li>Do not use crackers during high pollution days</li>
                    </ul>
                  </div>
                </div>
                {product.safety_info && (
                  <div className="text-gray-300 text-sm leading-relaxed">
                    <p className="font-semibold text-white mb-2">Product-specific safety notes:</p>
                    <p>{product.safety_info}</p>
                  </div>
                )}
              </div>
            )}
            {tab === 'specifications' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { label: 'Sound Level', value: product.sound_level || 'Medium' },
                  { label: 'Kids Safe', value: product.is_kids_safe ? '✅ Yes' : '❌ No' },
                  { label: 'Green Cracker', value: product.is_green_cracker ? '✅ Yes' : '❌ No' },
                  { label: 'Category', value: product.categories?.name || '—' },
                  { label: 'Stock', value: product.in_stock ? `${product.stock_qty} units` : 'Out of Stock' },
                  { label: 'SKU', value: product.sku || product.id.slice(0, 8).toUpperCase() },
                ].map(({ label, value }) => (
                  <div key={label} className="flex justify-between p-3 bg-dark-700 rounded-xl border border-white/5">
                    <span className="text-gray-400 text-sm">{label}</span>
                    <span className="text-white text-sm font-medium">{value}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Related Products */}
        {related.length > 0 && (
          <div>
            <h2 className="section-heading mb-6">Related Products</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 md:gap-4">
              {related.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
            </div>
          </div>
        )}
      </div>
    </>
  )
}
