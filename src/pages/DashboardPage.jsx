import { useState, useEffect } from 'react'
import { Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom'
import { Package, MapPin, Heart, User, ChevronRight, Download, RefreshCw, LogOut } from 'lucide-react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { supabase } from '@/lib/supabase'
import { useAuthStore } from '@/store/authStore'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

const STATUS_CLASSES = {
  pending:   'status-pending',
  packed:    'status-packed',
  shipped:   'status-shipped',
  delivered: 'status-delivered',
  cancelled: 'status-cancelled',
  payment_failed: 'status-cancelled',
}

function Orders() {
  const { user } = useAuthStore()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetch = async () => {
      const { data } = await supabase
        .from('orders')
        .select('*, order_items(*, products(name, offer_price, product_images(url)))')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
      setOrders(data || [])
      setLoading(false)
    }
    fetch()
  }, [])

  const downloadInvoice = (order) => {
    const doc = new jsPDF()
    doc.setFillColor(255, 193, 7)
    doc.rect(0, 0, 210, 35, 'F')
    doc.setTextColor(20, 20, 20)
    doc.setFontSize(18)
    doc.setFont('helvetica', 'bold')
    doc.text('SivaCrackers — Invoice', 14, 22)
    doc.setFontSize(10)
    doc.text(`Order: ORD-${order.id.slice(0,8).toUpperCase()}  |  Date: ${new Date(order.created_at).toLocaleDateString('en-IN')}`, 14, 30)
    autoTable(doc, {
      startY: 45,
      head: [['Product', 'Qty', 'Price', 'Total']],
      body: order.order_items?.map(i => [i.products?.name, i.quantity, `₹${i.unit_price}`, `₹${i.total_price}`]) || [],
      foot: [['','','Grand Total', `₹${order.grand_total}`]],
      headStyles: { fillColor: [255, 193, 7], textColor: [20,20,20] },
      footStyles: { fillColor: [255, 193, 7], textColor: [20,20,20], fontStyle: 'bold' },
    })
    doc.save(`SivaCrackers-${order.id.slice(0,8).toUpperCase()}.pdf`)
  }

  if (loading) return <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="shimmer h-32 rounded-2xl" />)}</div>

  if (orders.length === 0) return (
    <div className="text-center py-16">
      <div className="text-6xl mb-4">📦</div>
      <h3 className="text-xl font-semibold text-white mb-2">No orders yet</h3>
      <p className="text-gray-400 mb-6">Your order history will appear here</p>
      <Link to="/shop" className="btn-primary">Start Shopping</Link>
    </div>
  )

  return (
    <div className="space-y-4">
      {orders.map(order => (
        <div key={order.id} className="card p-5">
          <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
            <div>
              <p className="text-white font-bold">ORD-{order.id.slice(0,8).toUpperCase()}</p>
              <p className="text-gray-400 text-sm">{new Date(order.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
            </div>
            <div className="flex items-center gap-3">
              <span className={STATUS_CLASSES[order.status] || 'status-pending'}>
                {order.status?.replace('_', ' ').toUpperCase()}
              </span>
              <span className="text-brand-500 font-bold text-lg">₹{order.grand_total}</span>
            </div>
          </div>
          {/* Items preview */}
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2 mb-4">
            {order.order_items?.slice(0, 5).map((item, i) => (
              <div key={i} className="flex items-center gap-2 bg-dark-700 rounded-xl px-3 py-2 shrink-0">
                <span className="text-white text-sm truncate max-w-[120px]">{item.products?.name}</span>
                <span className="text-gray-500 text-xs">×{item.quantity}</span>
              </div>
            ))}
            {order.order_items?.length > 5 && (
              <div className="flex items-center bg-dark-700 rounded-xl px-3 py-2 text-gray-400 text-sm shrink-0">
                +{order.order_items.length - 5} more
              </div>
            )}
          </div>
          <div className="flex gap-3">
            <button onClick={() => downloadInvoice(order)} className="btn-secondary py-2 px-4 text-sm flex items-center gap-2">
              <Download className="w-4 h-4" /> Invoice
            </button>
            {order.status === 'delivered' && (
              <button className="btn-secondary py-2 px-4 text-sm flex items-center gap-2">
                <RefreshCw className="w-4 h-4" /> Reorder
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}

function Addresses() {
  const { user } = useAuthStore()
  const [addresses, setAddresses] = useState([])
  const [loading, setLoading]     = useState(true)

  useEffect(() => {
    supabase.from('addresses').select('*').eq('user_id', user.id)
      .order('is_default', { ascending: false })
      .then(({ data }) => { setAddresses(data || []); setLoading(false) })
  }, [])

  const deleteAddr = async (id) => {
    await supabase.from('addresses').delete().eq('id', id)
    setAddresses(a => a.filter(x => x.id !== id))
    toast.success('Address deleted')
  }

  if (loading) return <div className="shimmer h-40 rounded-2xl" />

  return (
    <div className="space-y-3">
      {addresses.map(addr => (
        <div key={addr.id} className="card p-4 flex justify-between items-start gap-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <p className="text-white font-semibold">{addr.name}</p>
              {addr.is_default && <span className="badge-green text-xs">Default</span>}
            </div>
            <p className="text-gray-400 text-sm">{addr.phone}</p>
            <p className="text-gray-400 text-sm">{addr.address_line1}, {addr.city}, {addr.state} – {addr.pincode}</p>
          </div>
          <button onClick={() => deleteAddr(addr.id)} className="text-gray-500 hover:text-red-400 text-xs transition-colors">Delete</button>
        </div>
      ))}
      {addresses.length === 0 && (
        <div className="text-center py-12 text-gray-400">
          <MapPin className="w-12 h-12 mx-auto mb-3 opacity-40" />
          <p>No saved addresses yet. Add one during checkout!</p>
        </div>
      )}
    </div>
  )
}

function ProfileSettings() {
  const { profile, updateProfile } = useAuthStore()
  const [name, setName]   = useState(profile?.name || '')
  const [email, setEmail] = useState(profile?.email || '')
  const [saving, setSaving] = useState(false)

  const handleSave = async () => {
    setSaving(true)
    try {
      await updateProfile({ name, email })
      toast.success('Profile updated!')
    } catch { toast.error('Failed to update') }
    setSaving(false)
  }

  return (
    <div className="card p-6 space-y-4 max-w-md">
      <h3 className="font-semibold text-white text-lg">Profile Settings</h3>
      <div>
        <label className="block text-sm text-gray-400 mb-1.5">Full Name</label>
        <input value={name} onChange={e => setName(e.target.value)} className="input" placeholder="Your name" />
      </div>
      <div>
        <label className="block text-sm text-gray-400 mb-1.5">Email (optional)</label>
        <input value={email} onChange={e => setEmail(e.target.value)} className="input" placeholder="your@email.com" type="email" />
      </div>
      <button onClick={handleSave} disabled={saving} className="btn-primary">
        {saving ? 'Saving...' : 'Save Changes'}
      </button>
    </div>
  )
}

const NAV_ITEMS = [
  { path: '/dashboard', label: 'My Orders', icon: Package, exact: true },
  { path: '/dashboard/addresses', label: 'Addresses', icon: MapPin },
  { path: '/wishlist', label: 'Wishlist', icon: Heart },
  { path: '/dashboard/profile', label: 'Profile', icon: User },
]

export default function DashboardPage() {
  const location = useLocation()
  const { profile, signOut } = useAuthStore()
  const navigate = useNavigate()

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="grid md:grid-cols-4 gap-6">
        {/* Sidebar */}
        <aside className="md:col-span-1">
          <div className="card p-4 mb-4">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-brand-500/20 rounded-full flex items-center justify-center text-brand-500 font-bold text-xl">
                {(profile?.name || 'U')[0].toUpperCase()}
              </div>
              <div>
                <p className="text-white font-semibold">{profile?.name || 'My Account'}</p>
                <p className="text-gray-500 text-xs">Customer</p>
              </div>
            </div>
            <nav className="space-y-1">
              {NAV_ITEMS.map(({ path, label, icon: Icon, exact }) => {
                const active = exact ? location.pathname === path : location.pathname.startsWith(path)
                return (
                  <Link key={path} to={path}
                    className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                      active ? 'bg-brand-500/10 text-brand-400 border border-brand-500/20' : 'text-gray-400 hover:bg-white/5 hover:text-white'
                    }`}>
                    <Icon className="w-4 h-4" /> {label}
                  </Link>
                )
              })}
              <button onClick={() => { signOut(); navigate('/') }}
                className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium text-red-400 hover:bg-red-500/10 w-full transition-all">
                <LogOut className="w-4 h-4" /> Sign Out
              </button>
            </nav>
          </div>
        </aside>

        {/* Content */}
        <main className="md:col-span-3">
          <Routes>
            <Route index element={<><h2 className="font-display text-2xl font-bold text-white mb-6">My Orders</h2><Orders /></>} />
            <Route path="addresses" element={<><h2 className="font-display text-2xl font-bold text-white mb-6">My Addresses</h2><Addresses /></>} />
            <Route path="profile" element={<><h2 className="font-display text-2xl font-bold text-white mb-6">Profile Settings</h2><ProfileSettings /></>} />
          </Routes>
        </main>
      </div>
    </div>
  )
}
