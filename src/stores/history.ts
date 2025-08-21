import { defineStore } from 'pinia'

import type { RouteLocationNormalized } from 'vue-router'

export const useHistoryStore = defineStore('history', {
  state: () => ({
    prevRoute: null as RouteLocationNormalized | null,
  }),

  getters: {
    getPrevRoute: (state) => state.prevRoute,
  },

  actions: {
    setPrevRoute(route: RouteLocationNormalized) {
      this.prevRoute = route
    },
  },
})
