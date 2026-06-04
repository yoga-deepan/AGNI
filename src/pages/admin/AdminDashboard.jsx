import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Package, ShoppingBag, Users, TrendingUp } from 'lucide-react'

export default function AdminDashboard() {
  const [stats, setStats] = useState({ orders:0, products:0, revenue:0, customers:0 })
  const [recentOrders, setRecentOrders] = useState([])

  useEffect(()=>{
    const fetch = async () => {
      const [ordRes, prodRes, custRes] = await Promise.all([
        supabase.from('orders').select('grand_total, status, created_at, id').order('created_at',{ascending:false}).limit(10),
        supabase.from('products').select('id',{count:'exact'}),
        supabase.from('profiles').select('id',{count:'exact'}),
      ])
      const orders = ordRes.data||[]
      const revenue = orders.reduce((s,o)=>s+(o.grand_total||0),0)
      setStats({ orders:ordRes.count||orders.length, products:prodRes.count||0, revenue, customers:custRes.count||0 })
      setRecentOrders(orders.slice(0,5))
    }
    fetch()
  },[])

  const STATUS_COLORS = { pending:'text-yellow-400', packed:'text-blue-400', shipped:'text-purple-400', delivered:'text-green-400', cancelled:'text-red-400' }

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-white mb-6">Dashboard</h1>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          {icon:ShoppingBag, label:'Total Orders', val:stats.orders, color:'text-brand-500'},
          {icon:TrendingUp, label:'Revenue', val:`₹${stats.revenue.toLocaleString()}`, color:'text-green-400'},
          {icon:Package, label:'Products', val:stats.products, color:'text-blue-400'},
          {icon:Users, label:'Customers', val:stats.customers, color:'text-purple-400'},
        ].map(({icon:Icon,label,val,color})=>(
          <div key={label} className="card p-5">
            <Icon className={`w-8 h-8 ${color} mb-2`}/>
            <p className="text-gray-400 text-xs mb-1">{label}</p>
            <p className={`text-2xl font-bold ${color}`}>{val}</p>
          </div>
        ))}
      </div>
      <div className="card p-5">
        <h2 className="font-semibold text-white mb-4">Recent Orders</h2>
        <div className="space-y-2">
          {recentOrders.map(o=>(
            <div key={o.id} className="flex justify-between items-center py-2 border-b border-white/5">
              <span className="text-gray-300 text-sm font-mono">ORD-{o.id.slice(0,8).toUpperCase()}</span>
              <span className={`text-sm font-medium capitalize ${STATUS_COLORS[o.status]||'text-gray-400'}`}>{o.status}</span>
              <span className="text-brand-500 font-bold">₹{o.grand_total}</span>
            </div>
          ))}
          {recentOrders.length===0&&<p className="text-gray-500 text-sm text-center py-4">No orders yet</p>}
        </div>
      </div>
    </div>
  )
}
