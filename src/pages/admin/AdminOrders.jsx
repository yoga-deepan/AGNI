import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import toast from 'react-hot-toast'

const STATUSES = ['pending','packed','shipped','delivered','cancelled']
const STATUS_CLASSES = { pending:'status-pending', packed:'status-packed', shipped:'status-shipped', delivered:'status-delivered', cancelled:'status-cancelled' }

export default function AdminOrders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(()=>{
    supabase.from('orders').select('*, profiles(name), addresses(city,state)').order('created_at',{ascending:false})
      .then(({data})=>{setOrders(data||[]);setLoading(false)})
  },[])

  const updateStatus = async (id, status) => {
    const {error} = await supabase.from('orders').update({status}).eq('id',id)
    if(error){toast.error('Failed');return}
    setOrders(o=>o.map(x=>x.id===id?{...x,status}:x))
    toast.success('Status updated!')
  }

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-white mb-6">Orders</h1>
      {loading ? <div className="shimmer h-64 rounded-2xl"/> : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-dark-700 border-b border-white/10">
                <tr>{['Order ID','Customer','Location','Amount','Status','Action'].map(h=><th key={h} className="text-left px-4 py-3 text-gray-400 font-medium">{h}</th>)}</tr>
              </thead>
              <tbody>
                {orders.map(o=>(
                  <tr key={o.id} className="border-b border-white/5 hover:bg-white/2">
                    <td className="px-4 py-3 text-brand-400 font-mono">ORD-{o.id.slice(0,8).toUpperCase()}</td>
                    <td className="px-4 py-3 text-white">{o.profiles?.name||'Customer'}</td>
                    <td className="px-4 py-3 text-gray-400">{o.addresses?.city},{o.addresses?.state}</td>
                    <td className="px-4 py-3 text-brand-500 font-bold">₹{o.grand_total}</td>
                    <td className="px-4 py-3"><span className={STATUS_CLASSES[o.status]||'status-pending'}>{o.status}</span></td>
                    <td className="px-4 py-3">
                      <select value={o.status} onChange={e=>updateStatus(o.id,e.target.value)} className="bg-dark-700 border border-white/10 rounded-lg px-2 py-1 text-white text-xs">
                        {STATUSES.map(s=><option key={s} value={s}>{s}</option>)}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {orders.length===0&&<p className="text-center text-gray-500 py-10">No orders</p>}
          </div>
        </div>
      )}
    </div>
  )
}
