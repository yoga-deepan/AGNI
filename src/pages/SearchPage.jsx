import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import ProductCard from '@/components/products/ProductCard'

export default function SearchPage() {
  const [searchParams] = useSearchParams()
  const q = searchParams.get('q') || ''
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!q) return
    const fetch = async () => {
      setLoading(true)
      const { data } = await supabase
        .from('products')
        .select('*, product_images(url)')
        .ilike('name', `%${q}%`)
        .eq('is_active', true)
        .limit(40)
      setResults(data || [])
      setLoading(false)
    }
    fetch()
  }, [q])

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold text-white mb-1 flex items-center gap-3">
          <Search className="w-7 h-7 text-brand-500" /> Search Results
        </h1>
        <p className="text-gray-400">
          {loading ? 'Searching...' : `${results.length} results for "${q}"`}
        </p>
      </div>
      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => <div key={i} className="card overflow-hidden"><div className="shimmer aspect-square" /><div className="p-3 space-y-2"><div className="shimmer h-4 rounded" /><div className="shimmer h-8 rounded" /></div></div>)}
        </div>
      ) : results.length === 0 && q ? (
        <div className="text-center py-20">
          <div className="text-6xl mb-4">🔍</div>
          <h3 className="text-xl font-semibold text-white mb-2">No results found</h3>
          <p className="text-gray-400">Try a different search term</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {results.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
        </div>
      )}
    </div>
  )
}
