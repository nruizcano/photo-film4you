import { defineStore } from 'pinia'
import { supabasePublic } from '@/api/supabaseClient'
import { useSupabase } from '@/composables/useSupabase'
import { setUserCookie, getUserCookie, removeUserCookie } from '@/helpers/cookieHelper.ts'
import type { User } from '@/models/User'

const { userServiceInstance } = useSupabase()

export const useUserStore = defineStore('auth', {
  state: () => ({
    user: null as User | null,
  }),

  getters: {
    isLoggedIn: (state) => !!state.user,
    isAdmin: (state) => state.user?.isAdmin ?? false,
    getUserId: (state) => state.user?.id ?? null,
    getUserFullName: (state) => state.user?.full_name ?? null,
    getUserEmail: (state) => state.user?.email ?? null,
  },

  actions: {
    async setUser() {
      try {
        const userFromCookie = getUserCookie()
        if (userFromCookie) {
          this.user = userFromCookie
          return
        }

        const fetchedUser = await userServiceInstance.getThisUser()
        if (fetchedUser) {
          this.user = fetchedUser
          setUserCookie(fetchedUser)
        }
      } catch (error) {
        console.error('Error while fetching user:', error)
      }
    },

    async logout() {
      try {
        await supabasePublic.auth.signOut()
        this.user = null
        removeUserCookie()
      } catch (error) {
        console.error('Error while logging out:', error)
      }
    },
  },
})
