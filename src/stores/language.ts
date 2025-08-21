import { defineStore } from 'pinia'

export const useLanguageStore = defineStore('language', {
  state: () => ({
    language: localStorage.getItem('language') || navigator.language.slice(0, 2) || 'en'
  }),

  getters: {
    getLanguage: (state) => state.language
  },

  actions: {
    setLanguage(lang: string) {
      this.language = lang
      localStorage.setItem('language', lang)
    }
  }
})
