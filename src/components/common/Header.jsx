import { useState, useRef, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import {
  ShoppingCart, Search, User, Menu, X, Heart,
  Sparkles, ChevronDown, LogOut, Package, MapPin
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useCartStore } from '@/store/cartStore'
import { useAuthStore } from '@/store/authStore'
import { supabase } from '@/lib/supabase'

const CATEGORIES = [
  { name: 'Sparklers',       slug: 'sparklers',       icon: '✨' },
  { name: 'Flower Pots',     slug: 'flower-pots',     icon: '🌸' },
  { name: 'Ground Chakkars', slug: 'ground-chakkars', icon: '🌀' },
  { name: 'Rockets',         slug: 'rockets',         icon: '🚀' },
  { name: 'Bombs',           slug: 'bombs',           icon: '💥' },
  { name: 'Kids Crackers',   slug: 'kids-crackers',   icon: '🎠' },
  { name: 'Twinkling Stars', slug: 'twinkling-stars', icon: '⭐' },
  { name: 'Fancy Crackers',  slug: 'fancy-crackers',  icon: '🎆' },
  { name: 'Gift Boxes',      slug: 'gift-boxes',      icon: '🎁' },
  { name: 'Combo Offers',    slug: 'combo-offers',    icon: '🎉' },
]

export default function Header() {
  const [mobileOpen, setMobileOpen]   = useState(false)
  const [searchOpen, setSearchOpen]   = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [catDropdown, setCatDropdown] = useState(false)
  const [userDropdown, setUserDropdown] = useState(false)
  const [scrolled, setScrolled]       = useState(false)

  const navigate    = useNavigate()
  const location    = useLocation()
  const searchRef   = useRef(null)
  const cartCount   = useCartStore(s => s.itemCount())
  const openCart    = useCartStore(s => s.openCart)
  const { user, profile, signOut, isLoggedIn } = useAuthStore()

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Live search
  useEffect(() => {
    if (!searchQuery.trim()) { setSearchResults([]); return }
    const timer = setTimeout(async () => {
      const { data } = await supabase
        .from('products')
        .select('id, name, slug, offer_price, images:product_images(url)')
        .ilike('name', `%${searchQuery}%`)
        .eq('is_active', true)
        .limit(6)
      setSearchResults(data || [])
    }, 300)
    return () => clearTimeout(timer)
  }, [searchQuery])

  const handleSearch = (e) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`)
      setSearchOpen(false)
      setSearchQuery('')
    }
  }

  return (
    <header
      className={`sticky-header transition-all duration-300 ${
        scrolled ? 'py-2 shadow-lg' : 'py-3'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 flex items-center gap-4">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 shrink-0">
          <div className="w-9 h-9 bg-festival-gradient rounded-xl flex items-center justify-center animate-glow">
            <Sparkles className="w-5 h-5 text-dark-900" />
          </div>
          <span className="font-display text-xl font-bold gradient-text hidden sm:block">
            SivaCrackers
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-1 ml-4">
          <Link to="/shop" className="btn-ghost text-sm">All Products</Link>
          <div
            className="relative"
            onMouseEnter={() => setCatDropdown(true)}
            onMouseLeave={() => setCatDropdown(false)}
          >
            <button className="btn-ghost text-sm flex items-center gap-1">
              Categories <ChevronDown className="w-4 h-4" />
            </button>
            <AnimatePresence>
              {catDropdown && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="absolute top-full left-0 mt-1 w-64 card p-2 z-50 grid grid-cols-1 gap-0.5"
                >
                  {CATEGORIES.map(cat => (
                    <Link
                      key={cat.slug}
                      to={`/shop/${cat.slug}`}
                      className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-brand-500/10 text-gray-300 hover:text-brand-400 transition-colors text-sm"
                      onClick={() => setCatDropdown(false)}
                    >
                      <span className="text-lg">{cat.icon}</span>
                      {cat.name}
                    </Link>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <Link to="/bulk-order" className="btn-ghost text-sm">Bulk Orders</Link>
        </nav>

        {/* Spacer */}
        <div className="flex-1" />

        {/* Search Bar (desktop) */}
        <div className="hidden md:block relative w-72">
          <form onSubmit={handleSearch}>
            <input
              type="text"
              placeholder="Search crackers..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="input py-2 pl-10 pr-4 text-sm h-10"
            />
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          </form>
          <AnimatePresence>
            {searchResults.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="absolute top-full mt-2 left-0 right-0 card p-2 z-50 space-y-1"
              >
                {searchResults.map(p => (
                  <Link
                    key={p.id}
                    to={`/product/${p.slug}`}
                    className="flex items-center gap-3 p-2 rounded-lg hover:bg-white/5 transition-colors"
                    onClick={() => { setSearchResults([]); setSearchQuery('') }}
                  >
                    <div className="w-10 h-10 bg-dark-700 rounded-lg overflow-hidden shrink-0">
                      {p.images?.[0]?.url && (
                        <img src={p.images[0].url} alt={p.name} className="w-full h-full object-cover" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm text-white truncate">{p.name}</div>
                      <div className="text-xs text-brand-500">₹{p.offer_price}</div>
                    </div>
                  </Link>
                ))}
                <button
                  className="w-full text-center text-xs text-brand-500 hover:text-brand-400 py-1"
                  onClick={handleSearch}
                >
                  View all results
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Action Icons */}
        <div className="flex items-center gap-1">
          {/* Mobile Search */}
          <button
            className="btn-ghost p-2 md:hidden"
            onClick={() => setSearchOpen(!searchOpen)}
          >
            <Search className="w-5 h-5" />
          </button>

          {/* Wishlist */}
          <Link to="/wishlist" className="btn-ghost p-2 hidden sm:flex">
            <Heart className="w-5 h-5" />
          </Link>

          {/* Cart */}
          <button
            className="btn-ghost p-2 relative"
            onClick={openCart}
            aria-label="Open cart"
          >
            <ShoppingCart className="w-5 h-5" />
            {cartCount > 0 && (
              <motion.span
                key={cartCount}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute -top-1 -right-1 w-5 h-5 bg-brand-500 text-dark-900 text-xs font-bold rounded-full flex items-center justify-center"
              >
                {cartCount > 9 ? '9+' : cartCount}
              </motion.span>
            )}
          </button>

          {/* User */}
          <div className="relative">
            <button
              className="btn-ghost p-2 hidden sm:flex"
              onClick={() => setUserDropdown(!userDropdown)}
            >
              <User className="w-5 h-5" />
            </button>
            <AnimatePresence>
              {userDropdown && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className="absolute right-0 top-full mt-2 w-56 card p-2 z-50"
                  onMouseLeave={() => setUserDropdown(false)}
                >
                  {isLoggedIn() ? (
                    <>
                      <div className="px-3 py-2 border-b border-white/10 mb-2">
                        <p className="text-sm font-semibold text-white">{profile?.name || 'My Account'}</p>
                        <p className="text-xs text-gray-500">{user?.phone}</p>
                      </div>
                      <Link to="/dashboard" className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-white/5 text-gray-300 text-sm" onClick={() => setUserDropdown(false)}>
                        <Package className="w-4 h-4" /> My Orders
                      </Link>
                      <Link to="/wishlist" className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-white/5 text-gray-300 text-sm" onClick={() => setUserDropdown(false)}>
                        <Heart className="w-4 h-4" /> Wishlist
                      </Link>
                      <Link to="/dashboard/addresses" className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-white/5 text-gray-300 text-sm" onClick={() => setUserDropdown(false)}>
                        <MapPin className="w-4 h-4" /> Addresses
                      </Link>
                      {profile?.role === 'admin' && (
                        <Link to="/admin" className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-brand-500/10 text-brand-500 text-sm" onClick={() => setUserDropdown(false)}>
                          <Sparkles className="w-4 h-4" /> Admin Panel
                        </Link>
                      )}
                      <div className="border-t border-white/10 mt-2 pt-2">
                        <button
                          className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-red-500/10 text-red-400 text-sm w-full"
                          onClick={() => { signOut(); setUserDropdown(false) }}
                        >
                          <LogOut className="w-4 h-4" /> Sign Out
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="p-2">
                      <Link to="/login" className="btn-primary w-full text-sm py-2" onClick={() => setUserDropdown(false)}>
                        Login / Sign Up
                      </Link>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            className="btn-ghost p-2 lg:hidden"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Search */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="md:hidden overflow-hidden border-t border-white/5"
          >
            <div className="p-3">
              <form onSubmit={handleSearch} className="relative">
                <input
                  ref={searchRef}
                  autoFocus
                  type="text"
                  placeholder="Search crackers..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="input py-2.5 pl-10 pr-4"
                />
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="lg:hidden overflow-hidden border-t border-white/5 bg-dark-900"
          >
            <nav className="p-4 space-y-1">
              <Link to="/shop" className="block px-4 py-3 rounded-xl hover:bg-white/5 text-gray-300" onClick={() => setMobileOpen(false)}>All Products</Link>
              <div className="px-4 py-2 text-xs text-gray-500 uppercase tracking-wider">Categories</div>
              {CATEGORIES.map(cat => (
                <Link
                  key={cat.slug}
                  to={`/shop/${cat.slug}`}
                  className="flex items-center gap-3 px-4 py-2.5 rounded-xl hover:bg-white/5 text-gray-300"
                  onClick={() => setMobileOpen(false)}
                >
                  <span>{cat.icon}</span>{cat.name}
                </Link>
              ))}
              <Link to="/bulk-order" className="block px-4 py-3 rounded-xl hover:bg-white/5 text-gray-300 border-t border-white/5 mt-2" onClick={() => setMobileOpen(false)}>
                Bulk Orders
              </Link>
              {!isLoggedIn() && (
                <Link to="/login" className="btn-primary w-full mt-3" onClick={() => setMobileOpen(false)}>
                  Login / Sign Up
                </Link>
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
