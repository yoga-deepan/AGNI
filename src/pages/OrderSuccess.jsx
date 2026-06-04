import { useEffect, useState, useRef } from 'react'
import { useParams, Link } from 'react-router-dom'
import { Package, Truck, Calendar, Download, Home, ShoppingBag, Check } from 'lucide-react'
import { motion } from 'framer-motion'
import { supabase } from '@/lib/supabase'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

function Confetti() {
  const colors = ['#ffc107','#ff9800','#f44336','#4caf50','#2196f3','#9c27b0']
  const particles = Array.from({ length: 60 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    color: colors[i % colors.length],
    delay: Math.random() * 2,
    dur: Math.random() * 2 + 2,
    size: Math.random() * 8 + 4,
  }))
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-50">
      {particles.map(p => (
        <motion.div
          key={p.id}
          className="absolute rounded-sm"
          style={{ left: `${p.x}%`, top: -20, width: p.size, height: p.size, background: p.color }}
          animate={{ y: window.innerHeight + 40, rotate: 360 * (Math.random() > 0.5 ? 1 : -1) }}
          transition={{ duration: p.dur, delay: p.delay, ease: 'easeIn' }}
        />
      ))}
    </div>
  )
}

export default function OrderSuccess() {
  const { orderId } = useParams()
  const [order, setOrder] = useState(null)
  const [showConfetti, setShowConfetti] = useState(true)

  useEffect(() => {
    const fetchOrder = async () => {
      const { data } = await supabase
        .from('orders')
        .select('*, order_items(*, products(name, offer_price)), addresses(*)')
        .eq('id', orderId)
        .single()
      setOrder(data)
    }
    fetchOrder()
    setTimeout(() => setShowConfetti(false), 4000)
  }, [orderId])

  const downloadInvoice = () => {
    if (!order) return
    const doc = new jsPDF()

    // Header
    doc.setFillColor(255, 193, 7)
    doc.rect(0, 0, 210, 40, 'F')
    doc.setTextColor(20, 20, 20)
    doc.setFontSize(22)
    doc.setFont('helvetica', 'bold')
    doc.text('SivaCrackers', 14, 22)
    doc.setFontSize(10)
    doc.setFont('helvetica', 'normal')
    doc.text('Sivakasi\'s #1 Online Fireworks Store', 14, 32)

    // Invoice info
    doc.setTextColor(60, 60, 60)
    doc.setFontSize(16)
    doc.setFont('helvetica', 'bold')
    doc.text('INVOICE', 150, 22)
    doc.setFontSize(10)
    doc.setFont('helvetica', 'normal')
    doc.text(`Order: ORD-${orderId.slice(0, 8).toUpperCase()}`, 150, 30)
    doc.text(`Date: ${new Date().toLocaleDateString('en-IN')}`, 150, 38)

    // Delivery address
    doc.setFontSize(11)
    doc.setFont('helvetica', 'bold')
    doc.text('Deliver To:', 14, 55)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(10)
    const addr = order.addresses
    doc.text(addr?.name || '', 14, 63)
    doc.text(addr?.phone || '', 14, 70)
    doc.text(`${addr?.address_line1}, ${addr?.city}, ${addr?.state} - ${addr?.pincode}`, 14, 77)

    // Items table
    autoTable(doc, {
      startY: 90,
      head: [['Product', 'Qty', 'Unit Price', 'Total']],
      body: order.order_items?.map(item => [
        item.products?.name || '',
        item.quantity,
        `₹${item.unit_price}`,
        `₹${item.total_price}`,
      ]) || [],
      styles: { fillColor: [26, 26, 26], textColor: [240, 240, 240] },
      headStyles: { fillColor: [255, 193, 7], textColor: [20, 20, 20], fontStyle: 'bold' },
      alternateRowStyles: { fillColor: [42, 42, 42] },
      foot: [
        ['', '', 'Subtotal', `₹${order.subtotal}`],
        ['', '', 'Delivery', order.delivery_charge === 0 ? 'FREE' : `₹${order.delivery_charge}`],
        ['', '', 'Discount', `₹${order.discount || 0}`],
        ['', '', 'Grand Total', `₹${order.grand_total}`],
      ],
      footStyles: { fillColor: [255, 193, 7], textColor: [20, 20, 20], fontStyle: 'bold' },
    })

    doc.save(`SivaCrackers-Invoice-${orderId.slice(0, 8).toUpperCase()}.pdf`)
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-12 text-center">
      {showConfetti && <Confetti />}

      {/* Success Animation */}
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
        className="w-24 h-24 bg-green-500/20 border-4 border-green-500 rounded-full flex items-center justify-center mx-auto mb-6"
      >
        <Check className="w-12 h-12 text-green-500" />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <h1 className="font-display text-4xl font-black text-white mb-2">Order Placed! 🎉</h1>
        <p className="text-gray-400 text-lg mb-1">Thank you for your order!</p>
        <p className="text-brand-500 font-mono font-bold text-lg mb-8">
          ORD-{orderId.slice(0, 8).toUpperCase()}
        </p>

        {/* Order details */}
        {order && (
          <div className="card p-6 text-left mb-6 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center gap-3">
                <Package className="w-5 h-5 text-brand-500" />
                <div>
                  <p className="text-gray-400 text-xs">Items</p>
                  <p className="text-white font-semibold">{order.order_items?.length} products</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-5 h-5 text-brand-500 font-bold text-lg leading-none">₹</div>
                <div>
                  <p className="text-gray-400 text-xs">Amount Paid</p>
                  <p className="text-brand-500 font-bold">₹{order.grand_total}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Calendar className="w-5 h-5 text-brand-500" />
                <div>
                  <p className="text-gray-400 text-xs">Expected Delivery</p>
                  <p className="text-white font-semibold">
                    {order.delivery_date
                      ? new Date(order.delivery_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
                      : '3-5 Business Days'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Truck className="w-5 h-5 text-brand-500" />
                <div>
                  <p className="text-gray-400 text-xs">Deliver To</p>
                  <p className="text-white font-semibold">{order.addresses?.city}, {order.addresses?.state}</p>
                </div>
              </div>
            </div>

            {/* Status Timeline */}
            <div className="border-t border-white/10 pt-4">
              <p className="text-gray-400 text-xs mb-3">Order Status</p>
              <div className="flex items-center gap-0">
                {['Order Placed', 'Processing', 'Shipped', 'Delivered'].map((s, i) => (
                  <div key={s} className="flex items-center flex-1 last:flex-none">
                    <div className={`flex flex-col items-center ${i === 0 ? 'text-green-400' : 'text-gray-600'}`}>
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${i === 0 ? 'bg-green-500' : 'bg-dark-700 border border-gray-700'}`}>
                        {i === 0 ? <Check className="w-3 h-3 text-dark-900" /> : i + 1}
                      </div>
                      <span className="text-xs mt-1 whitespace-nowrap">{s}</span>
                    </div>
                    {i < 3 && <div className={`flex-1 h-px mx-1 mb-5 ${i === 0 ? 'bg-green-500/30' : 'bg-gray-700'}`} />}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3">
          <button onClick={downloadInvoice} className="btn-secondary flex-1">
            <Download className="w-4 h-4" /> Download Invoice
          </button>
          <Link to="/dashboard" className="btn-primary flex-1">
            <Package className="w-4 h-4" /> Track Order
          </Link>
        </div>
        <div className="flex gap-3 mt-3">
          <Link to="/" className="btn-ghost flex-1 justify-center">
            <Home className="w-4 h-4" /> Home
          </Link>
          <Link to="/shop" className="btn-ghost flex-1 justify-center">
            <ShoppingBag className="w-4 h-4" /> Continue Shopping
          </Link>
        </div>
      </motion.div>
    </div>
  )
}
