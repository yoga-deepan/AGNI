import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { supabase } from '@/lib/supabase'

export const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],           // [{ product, quantity }]
      coupon: null,        // { code, discount_type, discount_value }
      deliveryCharge: 0,
      cartOpen: false,

      // ─── Items ─────────────────────────────────────────
      addItem: (product, qty = 1) => {
        const items = get().items
        const existing = items.find(i => i.product.id === product.id)
        if (existing) {
          set({
            items: items.map(i =>
              i.product.id === product.id
                ? { ...i, quantity: Math.min(i.quantity + qty, product.stock_qty ?? 99) }
                : i
            ),
          })
        } else {
          set({ items: [...items, { product, quantity: qty }] })
        }
        get().recalcDelivery()
      },

      removeItem: (productId) => {
        set({ items: get().items.filter(i => i.product.id !== productId) })
        get().recalcDelivery()
      },

      updateQty: (productId, qty) => {
        if (qty <= 0) { get().removeItem(productId); return }
        set({
          items: get().items.map(i =>
            i.product.id === productId ? { ...i, quantity: qty } : i
          ),
        })
        get().recalcDelivery()
      },

      clearCart: () => set({ items: [], coupon: null, deliveryCharge: 0 }),

      // ─── Coupon ────────────────────────────────────────
      applyCoupon: async (code) => {
        const { data, error } = await supabase
          .from('coupons')
          .select('*')
          .eq('code', code.toUpperCase())
          .eq('is_active', true)
          .gte('expires_at', new Date().toISOString())
          .single()

        if (error || !data) throw new Error('Invalid or expired coupon code')

        const subtotal = get().subtotal()
        if (data.min_order_value && subtotal < data.min_order_value) {
          throw new Error(`Minimum order ₹${data.min_order_value} required for this coupon`)
        }

        set({ coupon: data })
        return data
      },

      removeCoupon: () => set({ coupon: null }),

      // ─── Calculations ──────────────────────────────────
      subtotal: () =>
        get().items.reduce((sum, i) => sum + i.product.offer_price * i.quantity, 0),

      discount: () => {
        const { coupon } = get()
        if (!coupon) return 0
        const subtotal = get().subtotal()
        return coupon.discount_type === 'percentage'
          ? Math.min((subtotal * coupon.discount_value) / 100, coupon.max_discount ?? Infinity)
          : coupon.discount_value
      },

      mrpTotal: () =>
        get().items.reduce((sum, i) => sum + (i.product.mrp ?? i.product.offer_price) * i.quantity, 0),

      savingsOnMrp: () => get().mrpTotal() - get().subtotal(),

      recalcDelivery: () => {
        const subtotal = get().subtotal()
        set({ deliveryCharge: subtotal >= 500 ? 0 : 60 })
      },

      grandTotal: () =>
        Math.max(0, get().subtotal() - get().discount() + get().deliveryCharge),

      itemCount: () => get().items.reduce((sum, i) => sum + i.quantity, 0),

      // ─── UI ────────────────────────────────────────────
      openCart: () => set({ cartOpen: true }),
      closeCart: () => set({ cartOpen: false }),
      toggleCart: () => set({ cartOpen: !get().cartOpen }),
    }),
    {
      name: 'cart-store',
      partialize: (state) => ({ items: state.items, coupon: state.coupon }),
    }
  )
)
