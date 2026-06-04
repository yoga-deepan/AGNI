import { useState, useEffect, useCallback } from 'react'
import { useParams, useSearchParams, Link } from 'react-router-dom'
import { Filter, SlidersHorizontal, Grid3X3, List, ChevronDown, X } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { Helmet } from 'react-helmet-async'
import { supabase } from '@/lib/supabase'
import ProductCard from '@/components/products/ProductCard'

const CATEGORIES = [
  { name: 'All',             slug: '',               emoji: '🎆' },
  { name: 'Sparklers',       slug: 'sparklers',       emoji: '✨' },
  { name: 'Flower Pots',     slug: 'flower-pots',     emoji: '🌸' },
  { name: 'Ground Chakkars', slug: 'ground-chakkars', emoji: '🌀' },
  { name: 'Rockets',         slug: 'rockets',         emoji: '🚀' },
  { name: 'Bombs',           slug: 'bombs',           emoji: '💥' },
  { name: 'Kids Crackers',   slug: 'kids-crackers',   emoji: '🎠' },
  { name: 'Twinkling Stars', slug: 'twinkling-stars', emoji: '⭐' },
  { name: 'Fancy Crackers',  slug: 'fancy-crackers',  emoji: '🎆' },
  { name: 'Gift Boxes',      slug: 'gift-boxes',      emoji: '🎁' },
  { name: 'Combo Offers',    slug: 'combo-offers',    emoji: '🎉' },
]

const SORT_OPTIONS = [
  { value: 'popular',   label: 'Most Popular' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc','label': 'Price: High to Low' },
  { value: 'discount',  label: 'Highest Discount' },
  { value: 'new',       label: 'Newest First' },
]

export default function ShopPage() {
  const { category }                = useParams()
  const [searchParams, setSearchParams] = useSearchParams()

  const [products, setProducts]   = useState([])
  const [loading, setLoading]     = useState(true)
  const [total, setTotal]         = useState(0)
  const [page, setPage]           = useState(1)
  const [filtersOpen, setFiltersOpen] = useState(false)

  // Filter state
  const [priceRange, setPriceRange] = useState([0, 5000])
  const [soundLevels, setSoundLevels] = useState([])
  const [kidsOnly, setKidsOnly]    = useState(false)
  const [greenOnly, setGreenOnly]  = useState(false)
  const [inStockOnly, setInStockOnly] = useState(false)
  const [sort, setSort]            = useState(searchParams.get('sort') || 'popular')

  const PAGE_SIZE = 20

  const fetchProducts = useCallback(async () => {
    setLoading(true)
    let query = supabase
      .from('products')
      .select('*, product_images(url), categories!inner(slug)', { count: 'exact' })
      .eq('is_active', true)
      .gte('offer_price', priceRange[0])
      .lte('offer_price', priceRange[1])
      .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1)

    if (category) query = query.eq('categories.slug', category)
    if (kidsOnly) query = query.eq('is_kids_safe', true)
    if (greenOnly) query = query.eq('is_green_cracker', true)
    if (inStockOnly) query = query.eq('in_stock', true)
    if (soundLevels.length > 0) query = query.in('sound_level', soundLevels)

    switch (sort) {
      case 'price_asc':  query = query.order('offer_price', { ascending: true });  break
      case 'price_desc': query = query.order('offer_price', { ascending: false }); break
      case 'new':        query = query.order('created_at',  { ascending: false }); break
      case 'popular':    query = query.order('is_bestseller', { ascending: false }); break
      case 'discount':   query = query.order('mrp', { ascending: false }); break
    }

    const { data, count, error } = await query
    if (!error) { setProducts(data || []); setTotal(count || 0) }
    setLoading(false)
  }, [category, priceRange, soundLevels, kidsOnly, greenOnly, inStockOnly, sort, page])

  useEffect(() => { setPage(1) }, [category, priceRange, soundLevels, kidsOnly, greenOnly, inStockOnly, sort])
  useEffect(() => { fetchProducts() }, [fetchProducts])

  const toggleSound = (level) => {
    setSoundLevels(prev =>
      prev.includes(level) ? prev.filter(l => l !== level) : [...prev, level]
    )
  }

  const clearFilters = () => {
    setPriceRange([0, 5000])
    setSoundLevels([])
    setKidsOnly(false)
    setGreenOnly(false)
    setInStockOnly(false)
  }

  const activeFilterCount = [
    soundLevels.length > 0,
    kidsOnly, greenOnly, inStockOnly,
    priceRange[0] > 0 || priceRange[1] < 5000,
  ].filter(Boolean).length

  const currentCat = CATEGORIES.find(c => c.slug === (category || ''))
  const title = currentCat?.name || 'All Crackers'

  const FiltersPanel = () => (
    <div className="space-y-6">
      {/* Price Range */}
      <div>
        <h4 className="font-semibold text-white mb-3 text-sm">Price Range</h4>
        <div className="flex items-center gap-2 mb-2">
          <input
            type="number"
            value={priceRange[0]}
            onChange={e => setPriceRange([+e.target.value, priceRange[1]])}
            className="input py-1.5 text-sm w-20"
            min={0} max={priceRange[1]}
          />
          <span className="text-gray-500">–</span>
          <input
            type="number"
            value={priceRange[1]}
            onChange={e => setPriceRange([priceRange[0], +e.target.value])}
            className="input py-1.5 text-sm w-20"
            min={priceRange[0]} max={5000}
          />
        </div>
        <input
          type="range"
          min={0} max={5000}
          value={priceRange[1]}
          onChange={e => setPriceRange([priceRange[0], +e.target.value])}
          className="w-full accent-brand-500"
        />
      </div>

      {/* Sound Level */}
      <div>
        <h4 className="font-semibold text-white mb-3 text-sm">Sound Level</h4>
        <div className="space-y-2">
          {[
            { value: 'Low',    color: 'bg-green-500', label: '🟢 Low Sound' },
            { value: 'Medium', color: 'bg-yellow-500', label: '🟡 Medium Sound' },
            { value: 'High',   color: 'bg-red-500', label: '🔴 High Sound' },
          ].map(s => (
            <label key={s.value} className="flex items-center gap-2 cursor-pointer group">
              <input
                type="checkbox"
                checked={soundLevels.includes(s.value)}
                onChange={() => toggleSound(s.value)}
                className="w-4 h-4 accent-brand-500 cursor-pointer"
              />
              <span className="text-gray-300 text-sm group-hover:text-white transition-colors">{s.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Special Filters */}
      <div>
        <h4 className="font-semibold text-white mb-3 text-sm">Special</h4>
        <div className="space-y-2">
          {[
            { value: kidsOnly,   onChange: setKidsOnly,   label: '🛡️ Kids Safe Only' },
            { value: greenOnly,  onChange: setGreenOnly,  label: '🌿 Green Crackers Only' },
            { value: inStockOnly, onChange: setInStockOnly, label: '✅ In Stock Only' },
          ].map(({ value, onChange, label }) => (
            <label key={label} className="flex items-center gap-2 cursor-pointer group">
              <input
                type="checkbox"
                checked={value}
                onChange={e => onChange(e.target.checked)}
                className="w-4 h-4 accent-brand-500 cursor-pointer"
              />
              <span className="text-gray-300 text-sm group-hover:text-white transition-colors">{label}</span>
            </label>
          ))}
        </div>
      </div>

      {activeFilterCount > 0 && (
        <button onClick={clearFilters} className="flex items-center gap-2 text-red-400 hover:text-red-300 text-sm transition-colors">
          <X className="w-4 h-4" /> Clear all filters
        </button>
      )}
    </div>
  )

  return (
    <>
      <Helmet>
        <title>{title} — SivaCrackers</title>
      </Helmet>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-gray-500 mb-6">
          <Link to="/" className="hover:text-brand-400 transition-colors">Home</Link>
          <span>/</span>
          <Link to="/shop" className="hover:text-brand-400 transition-colors">Shop</Link>
          {category && (
            <>
              <span>/</span>
              <span className="text-white capitalize">{title}</span>
            </>
          )}
        </div>

        {/* Category Pills */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-4 mb-6">
          {CATEGORIES.map(cat => (
            <Link
              key={cat.slug}
              to={cat.slug ? `/shop/${cat.slug}` : '/shop'}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-all duration-200 shrink-0
                ${(category || '') === cat.slug
                  ? 'bg-brand-500 text-dark-900'
                  : 'bg-dark-800 text-gray-400 hover:bg-dark-700 hover:text-white border border-white/10'}`}
            >
              <span>{cat.emoji}</span>{cat.name}
            </Link>
          ))}
        </div>

        <div className="flex gap-6">
          {/* Sidebar Filters (desktop) */}
          <aside className="hidden lg:block w-56 shrink-0">
            <div className="card p-5 sticky top-20">
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-display font-bold text-white flex items-center gap-2">
                  <Filter className="w-4 h-4 text-brand-500" /> Filters
                </h3>
                {activeFilterCount > 0 && (
                  <span className="bg-brand-500 text-dark-900 text-xs font-bold px-2 py-0.5 rounded-full">
                    {activeFilterCount}
                  </span>
                )}
              </div>
              <FiltersPanel />
            </div>
          </aside>

          {/* Main Content */}
          <main className="flex-1 min-w-0">
            {/* Toolbar */}
            <div className="flex items-center justify-between mb-6 gap-4">
              <div>
                <h1 className="font-display text-2xl font-bold text-white">{title}</h1>
                <p className="text-gray-400 text-sm mt-0.5">
                  {loading ? 'Loading...' : `${total} products found`}
                </p>
              </div>

              <div className="flex items-center gap-3">
                {/* Mobile filter button */}
                <button
                  onClick={() => setFiltersOpen(true)}
                  className="lg:hidden btn-secondary py-2 px-3 text-sm flex items-center gap-2"
                >
                  <SlidersHorizontal className="w-4 h-4" />
                  Filters {activeFilterCount > 0 && `(${activeFilterCount})`}
                </button>

                {/* Sort */}
                <div className="relative">
                  <select
                    value={sort}
                    onChange={e => setSort(e.target.value)}
                    className="input py-2 pr-8 text-sm cursor-pointer appearance-none"
                  >
                    {SORT_OPTIONS.map(o => (
                      <option key={o.value} value={o.value}>{o.label}</option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                </div>
              </div>
            </div>

            {/* Products Grid */}
            {loading ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4">
                {Array.from({ length: 12 }).map((_, i) => (
                  <div key={i} className="card overflow-hidden">
                    <div className="shimmer aspect-square" />
                    <div className="p-3 space-y-2">
                      <div className="shimmer h-4 rounded w-3/4" />
                      <div className="shimmer h-3 rounded w-1/2" />
                      <div className="shimmer h-8 rounded" />
                    </div>
                  </div>
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="text-center py-20">
                <div className="text-6xl mb-4">😕</div>
                <h3 className="text-xl font-semibold text-white mb-2">No products found</h3>
                <p className="text-gray-400 mb-6">Try adjusting your filters</p>
                <button onClick={clearFilters} className="btn-primary">Clear Filters</button>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4">
                {products.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
              </div>
            )}

            {/* Pagination */}
            {total > PAGE_SIZE && (
              <div className="flex justify-center gap-2 mt-10">
                <button
                  disabled={page === 1}
                  onClick={() => setPage(p => p - 1)}
                  className="btn-secondary px-4 py-2 text-sm disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  ← Previous
                </button>
                {Array.from({ length: Math.ceil(total / PAGE_SIZE) }).map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setPage(i + 1)}
                    className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                      page === i + 1
                        ? 'bg-brand-500 text-dark-900'
                        : 'bg-dark-800 text-gray-400 hover:bg-dark-700'
                    }`}
                  >
                    {i + 1}
                  </button>
                ))}
                <button
                  disabled={page === Math.ceil(total / PAGE_SIZE)}
                  onClick={() => setPage(p => p + 1)}
                  className="btn-secondary px-4 py-2 text-sm disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Next →
                </button>
              </div>
            )}
          </main>
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      <AnimatePresence>
        {filtersOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/70 z-40"
              onClick={() => setFiltersOpen(false)}
            />
            <motion.div
              initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 300 }}
              className="fixed left-0 top-0 h-full w-80 bg-dark-800 z-50 overflow-y-auto"
            >
              <div className="flex items-center justify-between p-5 border-b border-white/10">
                <h3 className="font-display font-bold text-white flex items-center gap-2">
                  <Filter className="w-4 h-4 text-brand-500" /> Filters
                </h3>
                <button onClick={() => setFiltersOpen(false)} className="btn-ghost p-2">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-5">
                <FiltersPanel />
              </div>
              <div className="p-5 border-t border-white/10">
                <button onClick={() => setFiltersOpen(false)} className="btn-primary w-full">
                  Apply Filters
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  )
}
