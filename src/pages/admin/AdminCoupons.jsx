import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Plus, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'

const EMPTY = { code:'', discount_type:'percentage', discount_value:'', min_order_value:'', max_discount:'', expires_at:'', is_active:true }

export default function AdminCoupons() {
  const [coupons, setCoupons] = useState([])
  const [form, setForm] = useState(EMPTY)
  const set = (k,v) => setForm(f=>({...f,[k]:v}))

  useEffect(()=>{ supabase.from('coupons').select('*').order('created_at',{ascending:false}).then(({data})=>setCoupons(data||[])) },[])

  const add = async () => {
    if(!form.code||!form.discount_value){toast.error('Code and value required');return}
    const {data,error} = await supabase.from('coupons').insert({...form,code:form.code.toUpperCase(),discount_value:+form.discount_value,min_order_value:+form.min_order_value||null,max_discount:+form.max_discount||null}).select().single()
    if(error){toast.error(error.message);return}
    setCoupons(c=>[data,...c]); setForm(EMPTY); toast.success('Coupon created!')
  }

  const del = async (id) => { await supabase.from('coupons').delete().eq('id',id); setCoupons(c=>c.filter(x=>x.id!==id)); toast.success('Deleted') }

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-white mb-6">Coupons</h1>
      <div className="card p-4 mb-6 space-y-3">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div><label className="block text-xs text-gray-400 mb-1">Code *</label><input value={form.code} onChange={e=>set('code',e.target.value.toUpperCase())} className="input py-2 text-sm"/></div>
          <div><label className="block text-xs text-gray-400 mb-1">Type</label>
            <select value={form.discount_type} onChange={e=>set('discount_type',e.target.value)} className="input py-2 text-sm">
              <option value="percentage">Percentage %</option>
              <option value="flat">Flat ₹</option>
            </select>
          </div>
          <div><label className="block text-xs text-gray-400 mb-1">Value *</label><input value={form.discount_value} onChange={e=>set('discount_value',e.target.value)} type="number" className="input py-2 text-sm"/></div>
          <div><label className="block text-xs text-gray-400 mb-1">Min Order ₹</label><input value={form.min_order_value} onChange={e=>set('min_order_value',e.target.value)} type="number" className="input py-2 text-sm"/></div>
          <div><label className="block text-xs text-gray-400 mb-1">Max Discount ₹</label><input value={form.max_discount} onChange={e=>set('max_discount',e.target.value)} type="number" className="input py-2 text-sm"/></div>
          <div><label className="block text-xs text-gray-400 mb-1">Expires At</label><input value={form.expires_at} onChange={e=>set('expires_at',e.target.value)} type="date" className="input py-2 text-sm"/></div>
        </div>
        <button onClick={add} className="btn-primary"><Plus className="w-4 h-4"/>Create Coupon</button>
      </div>
      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-dark-700"><tr>{['Code','Type','Value','Min Order','Expires','Status',''].map(h=><th key={h} className="text-left px-4 py-3 text-gray-400">{h}</th>)}</tr></thead>
          <tbody>
            {coupons.map(c=>(
              <tr key={c.id} className="border-t border-white/5">
                <td className="px-4 py-3 text-brand-400 font-bold font-mono">{c.code}</td>
                <td className="px-4 py-3 text-gray-400">{c.discount_type}</td>
                <td className="px-4 py-3 text-white">{c.discount_type==='percentage'?`${c.discount_value}%`:`₹${c.discount_value}`}</td>
                <td className="px-4 py-3 text-gray-400">{c.min_order_value?`₹${c.min_order_value}`:'—'}</td>
                <td className="px-4 py-3 text-gray-400">{c.expires_at?new Date(c.expires_at).toLocaleDateString('en-IN'):'Never'}</td>
                <td className="px-4 py-3"><span className={c.is_active?'text-green-400':'text-red-400'}>{c.is_active?'Active':'Inactive'}</span></td>
                <td className="px-4 py-3"><button onClick={()=>del(c.id)} className="text-red-400 hover:text-red-300"><Trash2 className="w-4 h-4"/></button></td>
              </tr>
            ))}
          </tbody>
        </table>
        {coupons.length===0&&<p className="text-center text-gray-500 py-8">No coupons yet</p>}
      </div>
    </div>
  )
}
