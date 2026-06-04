import { supabase } from './supabase'

const RAZORPAY_KEY = import.meta.env.VITE_RAZORPAY_KEY_ID

/**
 * Creates a Razorpay order via Supabase Edge Function
 * then opens the Razorpay checkout modal
 */
export const initiatePayment = async ({
  orderId,
  amount,       // in paise (₹1 = 100 paise)
  currency = 'INR',
  receipt,
  customerName,
  customerEmail,
  customerPhone,
  onSuccess,
  onFailure,
}) => {
  // 1. Create Razorpay order via edge function
  const { data: rzpOrder, error } = await supabase.functions.invoke('create-razorpay-order', {
    body: { orderId, amount, currency, receipt },
  })

  if (error || !rzpOrder?.id) {
    console.error('Failed to create Razorpay order:', error)
    onFailure?.('Payment initiation failed. Please try again.')
    return
  }

  // 2. Open Razorpay checkout
  const options = {
    key: RAZORPAY_KEY,
    amount: rzpOrder.amount,
    currency: rzpOrder.currency,
    name: 'SivaCrackers',
    description: `Order #${receipt}`,
    image: '/logo.png',
    order_id: rzpOrder.id,
    prefill: {
      name: customerName,
      email: customerEmail,
      contact: customerPhone,
    },
    notes: { order_id: orderId },
    theme: { color: '#ffc107' },
    modal: {
      ondismiss: () => onFailure?.('Payment cancelled'),
    },
    handler: async (response) => {
      // 3. Verify payment via edge function
      const { data: verified, error: vErr } = await supabase.functions.invoke('verify-razorpay-payment', {
        body: {
          razorpay_order_id:   response.razorpay_order_id,
          razorpay_payment_id: response.razorpay_payment_id,
          razorpay_signature:  response.razorpay_signature,
          order_id: orderId,
        },
      })
      if (vErr || !verified?.success) {
        onFailure?.('Payment verification failed. Contact support.')
      } else {
        onSuccess?.(response)
      }
    },
  }

  const rzp = new window.Razorpay(options)
  rzp.on('payment.failed', (response) => {
    onFailure?.(response.error.description)
  })
  rzp.open()
}

export const formatAmountToPaise = (rupees) => Math.round(parseFloat(rupees) * 100)
export const formatPaiseToRupees = (paise) => (paise / 100).toFixed(2)
