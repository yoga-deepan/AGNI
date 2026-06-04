import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { supabase } from '@/lib/supabase'
import { useAuthStore } from './authStore'

export const useWishlistStore = create(
  persist(
    (set, get) => ({
      items: [],         // product ids (local cache)
      recentlyViewed: [], // last 10 products

      // ─── Wishlist ──────────────────────────────────────
      toggle: async (product) => {
        const { items } = get()
        const isWishlisted = items.includes(product.id)
        const user = useAuthStore.getState().user

        if (isWishlisted) {
          set({ items: items.filter(id => id !== product.id) })
          if (user) {
            await supabase.from('wishlist').delete()
              .eq('user_id', user.id).eq('product_id', product.id)
          }
        } else {
          set({ items: [...items, product.id] })
          if (user) {
            await supabase.from('wishlist').upsert({
              user_id: user.id,
              product_id: product.id,
            })
          }
        }
      },

      isWishlisted: (productId) => get().items.includes(productId),

      syncFromDB: async (userId) => {
        const { data } = await supabase
          .from('wishlist')
          .select('product_id')
          .eq('user_id', userId)
        if (data) set({ items: data.map(w => w.product_id) })
      },

      // ─── Recently Viewed ───────────────────────────────
      addRecentlyViewed: (product) => {
        const existing = get().recentlyViewed.filter(p => p.id !== product.id)
        set({ recentlyViewed: [product, ...existing].slice(0, 10) })
      },
    }),
    {
      name: 'wishlist-store',
      partialize: (state) => ({
        items: state.items,
        recentlyViewed: state.recentlyViewed,
      }),
    }
  )
)
