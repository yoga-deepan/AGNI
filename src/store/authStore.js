import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { supabase } from '@/lib/supabase'

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      profile: null,
      session: null,
      loading: true,

      // Initialize session from Supabase
      init: async () => {
        const { data: { session } } = await supabase.auth.getSession()
        if (session?.user) {
          const profile = await get().fetchProfile(session.user.id)
          set({ user: session.user, session, profile, loading: false })
        } else {
          set({ loading: false })
        }

        // Listen for auth changes
        supabase.auth.onAuthStateChange(async (event, session) => {
          if (session?.user) {
            const profile = await get().fetchProfile(session.user.id)
            set({ user: session.user, session, profile })
          } else {
            set({ user: null, session: null, profile: null })
          }
        })
      },

      fetchProfile: async (userId) => {
        const { data } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', userId)
          .single()
        return data
      },

      // OTP Phone Login
      sendOTP: async (phone) => {
        const formattedPhone = phone.startsWith('+') ? phone : `+91${phone}`
        const { error } = await supabase.auth.signInWithOtp({ phone: formattedPhone })
        if (error) throw error
        return formattedPhone
      },

      verifyOTP: async (phone, token) => {
        const { data, error } = await supabase.auth.verifyOtp({
          phone,
          token,
          type: 'sms',
        })
        if (error) throw error
        return data
      },

      signOut: async () => {
        await supabase.auth.signOut()
        set({ user: null, session: null, profile: null })
      },

      updateProfile: async (updates) => {
        const { user } = get()
        if (!user) return
        const { data, error } = await supabase
          .from('profiles')
          .update(updates)
          .eq('id', user.id)
          .select()
          .single()
        if (error) throw error
        set({ profile: data })
        return data
      },

      isAdmin: () => get().profile?.role === 'admin',
      isLoggedIn: () => !!get().user,
    }),
    {
      name: 'auth-store',
      partialize: (state) => ({ user: state.user, profile: state.profile }),
    }
  )
)
