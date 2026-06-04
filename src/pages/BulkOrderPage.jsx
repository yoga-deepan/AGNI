import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import toast from 'react-hot-toast'
import { Package, CheckCircle } from 'lucide-react'

export default function BulkOrderPage() {
  const [form, setForm] = useState({ name:'', phone:'', email:'', city:'', qty:'', product_interest:'', notes:'' })
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)
  const set = (k,v) => setForm(f => ({...f,[k]:v}))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    const { error } = await supabase.from('bulk_enquiries').insert(form)
    if (error) { toast.error('Failed to submit. Try again.'); setLoading(false); return }
    setSubmitted(true)
    setLoading(false)
  }

  if (submitted) return (
    <div className="max-w-xl mx-auto px-4 py-20 text-center">
      <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
      <h2 className="font-display text-3xl font-bold text-white mb-2">Enquiry Submitted!</h2>
      <p className="text-gray-400">Our team will contact you within 24 hours with a custom quote.</p>
    </div>
  )

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <div className="text-center mb-8">
        <Package className="w-12 h-12 text-brand-500 mx-auto mb-3" />
        <h1 className="font-display text-4xl font-bold text-white mb-2">Bulk Order Enquiry</h1>
        <p className="text-gray-400">Get wholesale pricing for orders above 10kg. Perfect for dealers, events & housing societies.</p>
      </div>
      <form onSubmit={handleSubmit} className="card p-6 space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div><label className="block text-xs text-gray-400 mb-1">Full Name *</label><input value={form.name} onChange={e=>set('name',e.target.value)} className="input" required/></div>
          <div><label className="block text-xs text-gray-400 mb-1">Phone *</label><input value={form.phone} onChange={e=>set('phone',e.target.value)} className="input" required/></div>
        </div>
        <div><label className="block text-xs text-gray-400 mb-1">Email</label><input value={form.email} onChange={e=>set('email',e.target.value)} type="email" className="input"/></div>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="block text-xs text-gray-400 mb-1">City *</label><input value={form.city} onChange={e=>set('city',e.target.value)} className="input" required/></div>
          <div><label className="block text-xs text-gray-400 mb-1">Approx Quantity (kg) *</label><input value={form.qty} onChange={e=>set('qty',e.target.value)} className="input" type="number" required/></div>
        </div>
        <div><label className="block text-xs text-gray-400 mb-1">Product Interest</label><input value={form.product_interest} onChange={e=>set('product_interest',e.target.value)} className="input" placeholder="e.g. Sparklers, Rockets, Gift Boxes"/></div>
        <div><label className="block text-xs text-gray-400 mb-1">Additional Notes</label><textarea value={form.notes} onChange={e=>set('notes',e.target.value)} rows={3} className="input resize-none"/></div>
        <button type="submit" disabled={loading} className="btn-primary w-full py-4">{loading ? 'Submitting...' : 'Submit Enquiry'}</button>
      </form>
    </div>
  )
}
