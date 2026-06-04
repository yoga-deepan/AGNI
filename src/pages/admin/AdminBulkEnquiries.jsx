import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

export default function AdminBulkEnquiries() {
  const [enquiries, setEnquiries] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(()=>{
    supabase.from('bulk_enquiries').select('*').order('created_at',{ascending:false})
      .then(({data})=>{setEnquiries(data||[]);setLoading(false)})
  },[])

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-white mb-6">Bulk Enquiries</h1>
      {loading?<div className="shimmer h-64 rounded-2xl"/>:(
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-dark-700"><tr>{['Name','Phone','Email','City','Qty (kg)','Product Interest','Date'].map(h=><th key={h} className="text-left px-4 py-3 text-gray-400">{h}</th>)}</tr></thead>
              <tbody>
                {enquiries.map(e=>(
                  <tr key={e.id} className="border-t border-white/5">
                    <td className="px-4 py-3 text-white">{e.name}</td>
                    <td className="px-4 py-3 text-gray-400">{e.phone}</td>
                    <td className="px-4 py-3 text-gray-400">{e.email||'—'}</td>
                    <td className="px-4 py-3 text-gray-400">{e.city}</td>
                    <td className="px-4 py-3 text-brand-500 font-bold">{e.qty}</td>
                    <td className="px-4 py-3 text-gray-400">{e.product_interest||'—'}</td>
                    <td className="px-4 py-3 text-gray-500">{new Date(e.created_at).toLocaleDateString('en-IN')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {enquiries.length===0&&<p className="text-center text-gray-500 py-10">No enquiries yet</p>}
          </div>
        </div>
      )}
    </div>
  )
}
