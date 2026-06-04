import { useWishlistStore } from '@/store/wishlistStore'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import ProductCard from '@/components/products/ProductCard'
import { Heart } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function WishlistPage() {
  const { items } = useWishlistStore()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!items.length) { setLoading(false); return }
    supabase.from('products').select('*, product_images(url)').in('id', items)
      .then(({ data }) => { setProducts(data || []); setLoading(false) })
  }, [items])

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="font-display text-3xl font-bold text-white mb-6 flex items-center gap-3">
        <Heart className="w-8 h-8 text-brand-500" /> My Wishlist
        <span className="text-lg text-gray-400 font-normal">({items.length} items)</span>
      </h1>
      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => <div key={i} className="card overflow-hidden"><div className="shimmer aspect-square"/><div className="p-3 space-y-2"><div className="shimmer h-4 rounded"/><div className="shimmer h-8 rounded"/></div></div>)}
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-6xl mb-4">💔</div>
          <h3 className="text-xl font-semibold text-white mb-2">Your wishlist is empty</h3>
          <p className="text-gray-400 mb-6">Save products you love by clicking the heart icon</p>
          <Link to="/shop" className="btn-primary">Browse Products</Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {products.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
        </div>
      )}
    </div>
  )
}
