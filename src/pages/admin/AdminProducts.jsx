import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Plus, Edit, Trash2, X } from 'lucide-react'
import toast from 'react-hot-toast'

const EMPTY = { name:'', slug:'', offer_price:'', mrp:'', sound_level:'Medium', is_kids_safe:false, is_green_cracker:false, is_bestseller:false, in_stock:true, stock_qty:100, description:'', category_id:'' }

export default function AdminProducts() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY)
  const [loading, setLoading] = useState(true)
  const set = (k,v) => setForm(f=>({...f,[k]:v}))

  useEffect(()=>{
    Promise.all([
      supabase.from('products').select('*, categories(name)').order('created_at',{ascending:false}),
      supabase.from('categories').select('*').order('name')
    ]).then(([pRes,cRes])=>{setProducts(pRes.data||[]);setCategories(cRes.data||[]);setLoading(false)})
  },[])

  const openNew = () => { setEditing(null); setForm(EMPTY); setShowForm(true) }
  const openEdit = (p) => { setEditing(p.id); setForm({...p}); setShowForm(true) }

  const handleSave = async () => {
    const payload = { ...form, offer_price:+form.offer_price, mrp:+form.mrp, stock_qty:+form.stock_qty }
    if (!payload.name || !payload.offer_price) { toast.error('Name and price required'); return }
    if (!payload.slug) payload.slug = payload.name.toLowerCase().replace(/\s+/g,'-').replace(/[^a-z0-9-]/g,'')
    const {data,error} = editing
      ? await supabase.from('products').update(payload).eq('id',editing).select().single()
      : await supabase.from('products').insert(payload).select().single()
    if(error){toast.error(error.message);return}
    setProducts(ps=>editing?ps.map(p=>p.id===editing?data:p):[data,...ps])
    setShowForm(false); toast.success(editing?'Product updated!':'Product added!')
  }

  const handleDelete = async (id) => {
    if(!confirm('Delete this product?'))return
    await supabase.from('products').delete().eq('id',id)
    setProducts(ps=>ps.filter(p=>p.id!==id))
    toast.success('Product deleted')
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="font-display text-2xl font-bold text-white">Products</h1>
        <button onClick={openNew} className="btn-primary"><Plus className="w-4 h-4"/>Add Product</button>
      </div>

      {showForm && (
        <div className="card p-5 mb-6 relative">
          <button onClick={()=>setShowForm(false)} className="absolute top-4 right-4 text-gray-500 hover:text-white"><X className="w-5 h-5"/></button>
          <h3 className="font-semibold text-white mb-4">{editing?'Edit':'Add'} Product</h3>
          <div className="grid grid-cols-2 gap-3 mb-3">
            <div><label className="block text-xs text-gray-400 mb-1">Name *</label><input value={form.name} onChange={e=>set('name',e.target.value)} className="input py-2 text-sm"/></div>
            <div><label className="block text-xs text-gray-400 mb-1">Slug</label><input value={form.slug} onChange={e=>set('slug',e.target.value)} className="input py-2 text-sm" placeholder="auto-generated"/></div>
            <div><label className="block text-xs text-gray-400 mb-1">Offer Price *</label><input value={form.offer_price} onChange={e=>set('offer_price',e.target.value)} type="number" className="input py-2 text-sm"/></div>
            <div><label className="block text-xs text-gray-400 mb-1">MRP</label><input value={form.mrp} onChange={e=>set('mrp',e.target.value)} type="number" className="input py-2 text-sm"/></div>
            <div><label className="block text-xs text-gray-400 mb-1">Stock Qty</label><input value={form.stock_qty} onChange={e=>set('stock_qty',e.target.value)} type="number" className="input py-2 text-sm"/></div>
            <div><label className="block text-xs text-gray-400 mb-1">Category</label>
              <select value={form.category_id} onChange={e=>set('category_id',e.target.value)} className="input py-2 text-sm">
                <option value="">Select category</option>
                {categories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div><label className="block text-xs text-gray-400 mb-1">Sound Level</label>
              <select value={form.sound_level} onChange={e=>set('sound_level',e.target.value)} className="input py-2 text-sm">
                {['Low','Medium','High'].map(s=><option key={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <div className="mb-3"><label className="block text-xs text-gray-400 mb-1">Description</label><textarea value={form.description} onChange={e=>set('description',e.target.value)} rows={2} className="input resize-none text-sm"/></div>
          <div className="flex gap-4 mb-4">
            {[['is_kids_safe','Kids Safe'],['is_green_cracker','Green Cracker'],['is_bestseller','Best Seller'],['in_stock','In Stock']].map(([k,l])=>(
              <label key={k} className="flex items-center gap-1.5 text-sm text-gray-300 cursor-pointer">
                <input type="checkbox" checked={!!form[k]} onChange={e=>set(k,e.target.checked)} className="accent-brand-500"/> {l}
              </label>
            ))}
          </div>
          <button onClick={handleSave} className="btn-primary">{editing?'Update':'Add'} Product</button>
        </div>
      )}

      {loading ? <div className="shimmer h-64 rounded-2xl"/> : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-dark-700 border-b border-white/10">
                <tr>{['Name','Category','Price','MRP','Stock','Status','Actions'].map(h=><th key={h} className="text-left px-4 py-3 text-gray-400 font-medium">{h}</th>)}</tr>
              </thead>
              <tbody>
                {products.map(p=>(
                  <tr key={p.id} className="border-b border-white/5 hover:bg-white/2">
                    <td className="px-4 py-3 text-white font-medium">{p.name}</td>
                    <td className="px-4 py-3 text-gray-400">{p.categories?.name||'—'}</td>
                    <td className="px-4 py-3 text-brand-500 font-bold">₹{p.offer_price}</td>
                    <td className="px-4 py-3 text-gray-500 line-through">₹{p.mrp||'—'}</td>
                    <td className="px-4 py-3 text-gray-400">{p.stock_qty}</td>
                    <td className="px-4 py-3"><span className={p.in_stock?'text-green-400':'text-red-400'}>{p.in_stock?'✅ In Stock':'❌ Out'}</span></td>
                    <td className="px-4 py-3 flex gap-2">
                      <button onClick={()=>openEdit(p)} className="text-blue-400 hover:text-blue-300"><Edit className="w-4 h-4"/></button>
                      <button onClick={()=>handleDelete(p.id)} className="text-red-400 hover:text-red-300"><Trash2 className="w-4 h-4"/></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {products.length===0&&<p className="text-center text-gray-500 py-10">No products yet</p>}
          </div>
        </div>
      )}
    </div>
  )
}
