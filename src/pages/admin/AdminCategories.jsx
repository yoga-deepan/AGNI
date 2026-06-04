import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Plus, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'

export default function AdminCategories() {
  const [cats, setCats] = useState([])
  const [name, setName] = useState('')
  const [slug, setSlug] = useState('')

  useEffect(()=>{ supabase.from('categories').select('*').order('name').then(({data})=>setCats(data||[])) },[])

  const add = async () => {
    if(!name) return
    const s = slug||name.toLowerCase().replace(/\s+/g,'-')
    const {data,error} = await supabase.from('categories').insert({name,slug:s}).select().single()
    if(error){toast.error(error.message);return}
    setCats(c=>[...c,data]); setName(''); setSlug(''); toast.success('Category added!')
  }

  const del = async (id) => {
    await supabase.from('categories').delete().eq('id',id)
    setCats(c=>c.filter(x=>x.id!==id)); toast.success('Deleted')
  }

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-white mb-6">Categories</h1>
      <div className="card p-4 mb-6 flex gap-3">
        <input value={name} onChange={e=>setName(e.target.value)} placeholder="Category name" className="input py-2 flex-1"/>
        <input value={slug} onChange={e=>setSlug(e.target.value)} placeholder="slug (auto)" className="input py-2 w-40"/>
        <button onClick={add} className="btn-primary shrink-0"><Plus className="w-4 h-4"/>Add</button>
      </div>
      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-dark-700"><tr><th className="text-left px-4 py-3 text-gray-400">Name</th><th className="text-left px-4 py-3 text-gray-400">Slug</th><th className="px-4 py-3"/></tr></thead>
          <tbody>
            {cats.map(c=>(
              <tr key={c.id} className="border-t border-white/5">
                <td className="px-4 py-3 text-white">{c.name}</td>
                <td className="px-4 py-3 text-gray-400 font-mono">{c.slug}</td>
                <td className="px-4 py-3 text-right"><button onClick={()=>del(c.id)} className="text-red-400 hover:text-red-300"><Trash2 className="w-4 h-4"/></button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
