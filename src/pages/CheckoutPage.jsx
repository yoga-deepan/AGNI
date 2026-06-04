import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { MapPin, Calendar, CreditCard, Plus, Check, ChevronRight, Tag, Truck, AlertCircle } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import toast from 'react-hot-toast'
import { supabase } from '@/lib/supabase'
import { useCartStore } from '@/store/cartStore'
import { useAuthStore } from '@/store/authStore'
import { initiatePayment, formatAmountToPaise } from '@/lib/razorpay'

const STEPS = ['Address', 'Schedule', 'Payment']

// ── Address Form ─────────────────────────────
function AddressForm({ onSave, initial = {} }) {
  const [form, setForm] = useState({
    name: '', phone: '', address_line1: '', address_line2: '',
    city: '', state: '', pincode: '', is_default: false, ...initial,
  })
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.name || !form.phone || !form.address_line1 || !form.city || !form.state || !form.pincode) {
      toast.error('Fill all required fields')
      return
    }
    onSave(form)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs text-gray-400 mb-1">Full Name *</label>
          <input value={form.name} onChange={e => set('name', e.target.value)} className="input py-2.5 text-sm" placeholder="John Doe" required />
        </div>
        <div>
          <label className="block text-xs text-gray-400 mb-1">Phone *</label>
          <input value={form.phone} onChange={e => set('phone', e.target.value)} className="input py-2.5 text-sm" placeholder="98765 43210" required />
        </div>
      </div>
      <div>
        <label className="block text-xs text-gray-400 mb-1">Address Line 1 *</label>
        <input value={form.address_line1} onChange={e => set('address_line1', e.target.value)} className="input py-2.5 text-sm" placeholder="House/Flat No., Street, Area" required />
      </div>
      <div>
        <label className="block text-xs text-gray-400 mb-1">Address Line 2</label>
        <input value={form.address_line2} onChange={e => set('address_line2', e.target.value)} className="input py-2.5 text-sm" placeholder="Landmark (optional)" />
      </div>
      <div className="grid grid-cols-3 gap-3">
        <div>
          <label className="block text-xs text-gray-400 mb-1">City *</label>
          <input value={form.city} onChange={e => set('city', e.target.value)} className="input py-2.5 text-sm" placeholder="City" required />
        </div>
        <div>
          <label className="block text-xs text-gray-400 mb-1">State *</label>
          <input value={form.state} onChange={e => set('state', e.target.value)} className="input py-2.5 text-sm" placeholder="State" required />
        </div>
        <div>
          <label className="block text-xs text-gray-400 mb-1">PIN Code *</label>
          <input value={form.pincode} onChange={e => set('pincode', e.target.value.replace(/\D/g, '').slice(0, 6))} className="input py-2.5 text-sm" placeholder="600001" required />
        </div>
      </div>
      <label className="flex items-center gap-2 cursor-pointer">
        <input type="checkbox" checked={form.is_default} onChange={e => set('is_default', e.target.checked)} className="w-4 h-4 accent-brand-500" />
        <span className="text-gray-300 text-sm">Set as default address</span>
      </label>
      <button type="submit" className="btn-primary w-full">
        Save & Continue
      </button>
    </form>
  )
}

// ── Checkout Page ─────────────────────────────
export default function CheckoutPage() {
  const navigate  = useNavigate()
  const { user, profile } = useAuthStore()
  const {
    items, subtotal, discount, deliveryCharge, grandTotal,
    coupon, applyCoupon, removeCoupon, clearCart
  } = useCartStore()

  const [step, setStep]             = useState(0) // 0=address, 1=schedule, 2=payment
  const [addresses, setAddresses]   = useState([])
  const [selectedAddr, setSelectedAddr] = useState(null)
  const [showAddrForm, setShowAddrForm] = useState(false)
  const [deliveryDate, setDeliveryDate] = useState('')
  const [couponCode, setCouponCode] = useState('')
  const [couponLoading, setCouponLoading] = useState(false)
  const [paymentLoading, setPaymentLoading] = useState(false)
  const [notes, setNotes]           = useState('')

  useEffect(() => {
    if (items.length === 0) navigate('/cart')
    loadAddresses()
    // Default delivery date: 3 days from now
    const d = new Date()
    d.setDate(d.getDate() + 3)
    setDeliveryDate(d.toISOString().split('T')[0])
  }, [])

  const loadAddresses = async () => {
    const { data } = await supabase
      .from('addresses')
      .select('*')
      .eq('user_id', user.id)
      .order('is_default', { ascending: false })
    setAddresses(data || [])
    if (data?.length > 0) setSelectedAddr(data[0].id)
  }

  const saveAddress = async (form) => {
    const { data, error } = await supabase
      .from('addresses')
      .insert({ ...form, user_id: user.id })
      .select()
      .single()
    if (error) { toast.error('Failed to save address'); return }

    if (form.is_default) {
      await supabase.from('addresses').update({ is_default: false }).eq('user_id', user.id).neq('id', data.id)
    }
    await loadAddresses()
    setSelectedAddr(data.id)
    setShowAddrForm(false)
    setStep(1)
    toast.success('Address saved!')
  }

  const handleCoupon = async () => {
    if (!couponCode.trim()) return
    setCouponLoading(true)
    try {
      await applyCoupon(couponCode)
      toast.success('Coupon applied! 🎉')
    } catch (err) {
      toast.error(err.message)
    } finally {
      setCouponLoading(false)
    }
  }

  const handlePlaceOrder = async () => {
    if (!selectedAddr) { toast.error('Select a delivery address'); return }
    setPaymentLoading(true)

    try {
      const address = addresses.find(a => a.id === selectedAddr)

      // Create order in DB
      const { data: order, error } = await supabase
        .from('orders')
        .insert({
          user_id: user.id,
          address_id: selectedAddr,
          coupon_id: coupon?.id || null,
          subtotal: subtotal(),
          discount: discount(),
          delivery_charge: deliveryCharge,
          grand_total: grandTotal(),
          status: 'pending',
          payment_status: 'pending',
          delivery_date: deliveryDate,
          notes,
        })
        .select()
        .single()

      if (error) throw error

      // Insert order items
      const orderItems = items.map(({ product, quantity }) => ({
        order_id: order.id,
        product_id: product.id,
        quantity,
        unit_price: product.offer_price,
        total_price: product.offer_price * quantity,
      }))
      await supabase.from('order_items').insert(orderItems)

      // Initiate Razorpay payment
      initiatePayment({
        orderId: order.id,
        amount: formatAmountToPaise(grandTotal()),
        receipt: `ORD-${order.id.slice(0, 8).toUpperCase()}`,
        customerName: address.name,
        customerEmail: profile?.email || '',
        customerPhone: address.phone,
        onSuccess: async (response) => {
          clearCart()
          navigate(`/order-success/${order.id}`)
        },
        onFailure: async (msg) => {
          await supabase.from('orders').update({ status: 'payment_failed' }).eq('id', order.id)
          toast.error(msg || 'Payment failed')
          setPaymentLoading(false)
        },
      })
    } catch (err) {
      toast.error('Something went wrong. Please try again.')
      setPaymentLoading(false)
    }
  }

  const minDate = new Date()
  minDate.setDate(minDate.getDate() + 2)

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <Link to="/cart" className="text-gray-400 hover:text-white text-sm flex items-center gap-1 mb-4">
          ← Back to Cart
        </Link>
        <h1 className="font-display text-3xl font-bold text-white">Checkout</h1>
      </div>

      {/* Progress Steps */}
      <div className="flex items-center gap-0 mb-8">
        {STEPS.map((s, i) => (
          <div key={s} className="flex items-center flex-1 last:flex-none">
            <div className={`flex items-center gap-2 ${i <= step ? 'text-brand-500' : 'text-gray-600'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold border-2 transition-all
                ${i < step ? 'bg-brand-500 border-brand-500 text-dark-900'
                  : i === step ? 'border-brand-500 text-brand-500'
                  : 'border-gray-700 text-gray-600'}`}>
                {i < step ? <Check className="w-4 h-4" /> : i + 1}
              </div>
              <span className="text-sm font-medium hidden sm:block">{s}</span>
            </div>
            {i < STEPS.length - 1 && (
              <div className={`flex-1 h-px mx-3 transition-all ${i < step ? 'bg-brand-500' : 'bg-gray-700'}`} />
            )}
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left — Steps */}
        <div className="lg:col-span-2 space-y-4">
          {/* Step 0: Address */}
          <div className={`card ${step > 0 ? 'opacity-60' : ''}`}>
            <div
              className="flex items-center justify-between p-5 cursor-pointer"
              onClick={() => step > 0 && setStep(0)}
            >
              <h3 className="font-semibold text-white flex items-center gap-2">
                <MapPin className="w-5 h-5 text-brand-500" /> Delivery Address
              </h3>
              {step > 0 && selectedAddr && (
                <span className="text-xs text-brand-400">Edit</span>
              )}
            </div>
            {step === 0 && (
              <div className="px-5 pb-5 space-y-3">
                {/* Saved addresses */}
                {addresses.map(addr => (
                  <label
                    key={addr.id}
                    className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-all ${
                      selectedAddr === addr.id ? 'border-brand-500 bg-brand-500/5' : 'border-white/10 hover:border-white/20'
                    }`}
                  >
                    <input
                      type="radio"
                      checked={selectedAddr === addr.id}
                      onChange={() => setSelectedAddr(addr.id)}
                      className="mt-0.5 accent-brand-500"
                    />
                    <div className="flex-1">
                      <p className="text-white font-medium text-sm">{addr.name}</p>
                      <p className="text-gray-400 text-sm">{addr.phone}</p>
                      <p className="text-gray-400 text-sm">{addr.address_line1}, {addr.address_line2 && `${addr.address_line2}, `}{addr.city}, {addr.state} – {addr.pincode}</p>
                      {addr.is_default && <span className="badge-green text-xs mt-1">Default</span>}
                    </div>
                  </label>
                ))}

                {/* Add new */}
                {!showAddrForm && (
                  <button onClick={() => setShowAddrForm(true)} className="w-full flex items-center gap-2 justify-center py-3 border-2 border-dashed border-white/20 rounded-xl text-gray-400 hover:border-brand-500/50 hover:text-brand-400 transition-all text-sm">
                    <Plus className="w-4 h-4" /> Add New Address
                  </button>
                )}
                {showAddrForm && (
                  <div className="border border-white/10 rounded-xl p-4">
                    <AddressForm onSave={saveAddress} />
                    <button onClick={() => setShowAddrForm(false)} className="w-full mt-2 text-gray-500 hover:text-gray-400 text-sm">Cancel</button>
                  </div>
                )}

                {selectedAddr && !showAddrForm && (
                  <button onClick={() => setStep(1)} className="btn-primary w-full">
                    Continue to Schedule <ChevronRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Step 1: Delivery Date */}
          <div className={`card ${step !== 1 ? 'opacity-60' : ''}`}>
            <div className="flex items-center justify-between p-5 cursor-pointer" onClick={() => step > 1 && setStep(1)}>
              <h3 className="font-semibold text-white flex items-center gap-2">
                <Calendar className="w-5 h-5 text-brand-500" /> Delivery Schedule
              </h3>
              {step > 1 && <span className="text-xs text-brand-400">Edit</span>}
            </div>
            {step === 1 && (
              <div className="px-5 pb-5 space-y-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Preferred Delivery Date</label>
                  <input
                    type="date"
                    value={deliveryDate}
                    onChange={e => setDeliveryDate(e.target.value)}
                    min={minDate.toISOString().split('T')[0]}
                    className="input"
                  />
                  <p className="text-gray-500 text-xs mt-1">
                    * Delivery takes 2-5 business days depending on your location
                  </p>
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Special Instructions (optional)</label>
                  <textarea
                    value={notes}
                    onChange={e => setNotes(e.target.value)}
                    rows={2}
                    className="input resize-none"
                    placeholder="Any special delivery instructions..."
                  />
                </div>
                <div className="flex items-start gap-2 p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-xl">
                  <AlertCircle className="w-4 h-4 text-yellow-400 shrink-0 mt-0.5" />
                  <p className="text-yellow-300 text-xs">
                    Fireworks require adult signature upon delivery. Please ensure someone above 18 is available.
                  </p>
                </div>
                <button onClick={() => setStep(2)} className="btn-primary w-full">
                  Continue to Payment <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          {/* Step 2: Payment */}
          <div className={`card ${step !== 2 ? 'opacity-60' : ''}`}>
            <div className="p-5">
              <h3 className="font-semibold text-white flex items-center gap-2 mb-4">
                <CreditCard className="w-5 h-5 text-brand-500" /> Payment
              </h3>
              {step === 2 && (
                <div className="space-y-4">
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { icon: '💳', label: 'Cards' },
                      { icon: '📱', label: 'UPI' },
                      { icon: '🏦', label: 'Net Banking' },
                    ].map(m => (
                      <div key={m.label} className="flex flex-col items-center gap-2 p-3 bg-dark-700 rounded-xl border border-white/10">
                        <span className="text-2xl">{m.icon}</span>
                        <span className="text-gray-300 text-xs">{m.label}</span>
                      </div>
                    ))}
                  </div>
                  <p className="text-gray-500 text-xs text-center">
                    Payments processed securely via Razorpay. Your card details are never stored.
                  </p>
                  <button
                    onClick={handlePlaceOrder}
                    disabled={paymentLoading}
                    className="btn-primary w-full py-4 text-base"
                  >
                    {paymentLoading ? '⏳ Processing...' : `💳 Pay ₹${grandTotal().toFixed(0)} Securely`}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right — Order Summary */}
        <div className="space-y-4">
          {/* Coupon */}
          <div className="card p-4">
            <h3 className="font-semibold text-white flex items-center gap-2 mb-3">
              <Tag className="w-4 h-4 text-brand-500" /> Coupon Code
            </h3>
            {coupon ? (
              <div className="flex items-center justify-between p-3 bg-green-500/10 border border-green-500/20 rounded-xl">
                <div>
                  <p className="text-green-400 font-bold text-sm">{coupon.code}</p>
                  <p className="text-green-300 text-xs">−₹{discount().toFixed(0)} saved</p>
                </div>
                <button onClick={removeCoupon} className="text-gray-500 hover:text-red-400 text-xs">Remove</button>
              </div>
            ) : (
              <div className="flex gap-2">
                <input
                  value={couponCode}
                  onChange={e => setCouponCode(e.target.value.toUpperCase())}
                  placeholder="Enter coupon code"
                  className="input py-2.5 text-sm flex-1"
                />
                <button
                  onClick={handleCoupon}
                  disabled={couponLoading}
                  className="btn-secondary py-2.5 px-4 text-sm shrink-0"
                >
                  {couponLoading ? '...' : 'Apply'}
                </button>
              </div>
            )}
          </div>

          {/* Summary */}
          <div className="card p-4 space-y-3">
            <h3 className="font-semibold text-white mb-3">Order Summary</h3>
            {/* Items */}
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {items.map(({ product, quantity }) => (
                <div key={product.id} className="flex items-center gap-2">
                  <div className="w-10 h-10 bg-dark-700 rounded-lg overflow-hidden shrink-0">
                    <img src={product.image_url || product.images?.[0]?.url} alt="" className="w-full h-full object-cover" onError={e => e.target.src = '/placeholder-product.jpg'} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-xs truncate">{product.name}</p>
                    <p className="text-gray-500 text-xs">× {quantity}</p>
                  </div>
                  <span className="text-brand-500 text-sm font-medium shrink-0">
                    ₹{(product.offer_price * quantity).toFixed(0)}
                  </span>
                </div>
              ))}
            </div>
            <div className="border-t border-white/10 pt-3 space-y-2">
              <div className="flex justify-between text-sm text-gray-400">
                <span>Subtotal</span><span>₹{subtotal().toFixed(0)}</span>
              </div>
              {coupon && (
                <div className="flex justify-between text-sm text-green-400">
                  <span>Discount</span><span>−₹{discount().toFixed(0)}</span>
                </div>
              )}
              <div className="flex justify-between text-sm text-gray-400">
                <span className="flex items-center gap-1"><Truck className="w-3 h-3" /> Delivery</span>
                <span className={deliveryCharge === 0 ? 'text-green-400' : ''}>{deliveryCharge === 0 ? 'FREE' : `₹${deliveryCharge}`}</span>
              </div>
              <div className="flex justify-between font-bold text-white border-t border-white/10 pt-2">
                <span>Total</span>
                <span className="text-brand-500 text-lg">₹{grandTotal().toFixed(0)}</span>
              </div>
            </div>
          </div>

          {/* Safe payment badge */}
          <div className="flex items-center justify-center gap-2 text-gray-500 text-xs">
            <Shield className="w-4 h-4" />
            <span>100% Secure Payment powered by Razorpay</span>
          </div>
        </div>
      </div>
    </div>
  )
}
