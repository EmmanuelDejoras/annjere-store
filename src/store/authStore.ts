import { create } from 'zustand'
import { supabase } from '@/lib/supabase'
import type { User, Role } from '@/types/auth'

interface AuthState {
  currentUser: User | null
  loading: boolean
  initAuth: () => Promise<void>
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>
  register: (
    name: string,
    email: string,
    password: string,
  ) => Promise<{ success: boolean; error?: string }>
  logout: () => Promise<void>
}

async function fetchProfile(userId: string): Promise<{ name: string; role: Role } | null> {
  const { data } = await supabase
    .from('profiles')
    .select('name, role')
    .eq('id', userId)
    .single()
  if (!data) return null
  return { name: data.name as string, role: data.role as Role }
}

export const useAuthStore = create<AuthState>()((set) => ({
  currentUser: null,
  loading: true,

  initAuth: async () => {
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession()

      if (session?.user) {
        const profile = await fetchProfile(session.user.id)
        set({
          currentUser: profile
            ? { id: session.user.id, name: profile.name, email: session.user.email!, role: profile.role }
            : null,
          loading: false,
        })
      } else {
        set({ currentUser: null, loading: false })
      }
    } catch {
      set({ currentUser: null, loading: false })
    }

    supabase.auth.onAuthStateChange(async (_event, session) => {
      if (!session) {
        set({ currentUser: null })
        return
      }
      const profile = await fetchProfile(session.user.id)
      set({
        currentUser: profile
          ? { id: session.user.id, name: profile.name, email: session.user.email!, role: profile.role }
          : null,
      })
    })
  },

  login: async (email, password) => {
    const { error } = await supabase.auth.signInWithPassword({
      email: email.toLowerCase().trim(),
      password,
    })
    if (error) {
      return { success: false, error: 'Invalid email or password.' }
    }
    return { success: true }
  },

  register: async (name, email, password) => {
    const { error } = await supabase.auth.signUp({
      email: email.toLowerCase().trim(),
      password,
      options: { data: { name: name.trim() } },
    })
    if (error) {
      if (error.message.toLowerCase().includes('already registered')) {
        return { success: false, error: 'An account with this email already exists.' }
      }
      return { success: false, error: error.message }
    }
    return { success: true }
  },

  logout: async () => {
    try {
      await supabase.auth.signOut()
    } catch {
      // Ensure we clear user even if signOut fails (e.g. network/Supabase down)
    }
    set({ currentUser: null })
  },
}))
