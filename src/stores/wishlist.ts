import { defineStore } from 'pinia'

import type { Product } from '@/models/Product'

export const useWishlistStore = defineStore('wishlist', {
  state: () => ({
    products: JSON.parse(localStorage.getItem('wishlistProducts') || '[]'),
  }),

  getters: {
    isInWishlist(state): (product: Product) => boolean {
      return (product: Product): boolean => {
        return state.products.some((p: Product) => p.id === product.id)
      }
    },
  },

  actions: {
    addProductToWishlist(product: Product) {
      this.products.push(product)
      this.updateLocalStorage()
    },

    removeProductFromWishlist(product: Product) {
      this.products = this.products.filter((p: Product) => p.id !== product.id)
      this.updateLocalStorage()
    },

    clearWishlist(): void {
      this.products = []
      this.updateLocalStorage()
    },

    updateLocalStorage() {
      localStorage.setItem('wishlistProducts', JSON.stringify(this.products))
    },
  },
})
