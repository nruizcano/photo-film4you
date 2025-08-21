import { defineStore } from 'pinia'

import type { Product } from '@/models/Product'

export interface CartProduct {
  product: Product
  quantity: number
  dates: [Date, Date]
}

export const useCartStore = defineStore('cart', {
  state: () => ({
    products: JSON.parse(localStorage.getItem('cartProducts') || '[]').map(
      (item: CartProduct): CartProduct => ({
        ...item,
        dates: [new Date(item.dates[0]), new Date(item.dates[1])],
      }),
    ),
  }),

  getters: {
    isProductInCart(state): (cartProduct: CartProduct) => boolean {
      return (cartProduct: CartProduct): boolean => {
        return state.products.some(
          (p: CartProduct) =>
            p.product.id === cartProduct.product.id &&
            cartProduct.dates.every((date: Date, index: number) => {
              return (
                p.dates[index].getDate() === date.getDate() &&
                p.dates[index].getMonth() === date.getMonth() &&
                p.dates[index].getFullYear() === date.getFullYear()
              )
            }),
        )
      }
    },

    getProductsNumDays(): number[] {
      return this.products.map((product: CartProduct): number => {
        const [startDate, endDate] = product.dates
        const diffTime = endDate.getTime() - startDate.getTime()
        const days = diffTime / (1000 * 3600 * 24) + 1
        return Math.round(days)
      })
    },

    getProductsTotalPrice(): number[] {
      return this.products.map((cartProduct: CartProduct, index: number): number => {
        const numDays = this.getProductsNumDays[index]
        const pricePerProduct = cartProduct.product.daily_price * numDays * cartProduct.quantity
        return pricePerProduct
      })
    },

    getProductsDates(): [Date, Date][] {
      return this.products.map((product: CartProduct): [Date, Date] => {
        return product.dates
      })
    },

    getCartTotalPrice(): number {
      const pricePerProduct = this.getProductsTotalPrice
      return pricePerProduct.reduce((total, price) => total + price, 0)
    },
  },

  actions: {
    addProductToCart(product: CartProduct): void {
      this.products.push(product)
      this.updateLocalStorage()
    },

    setProductQuantity(index: number | string, quantity: number): void {
      this.products[index].quantity = quantity
      this.updateLocalStorage()
    },

    setProductDates(index: number | string, dates: [Date, Date]): void {
      this.products[index].dates = dates
      this.updateLocalStorage()
    },

    increaseProductQuantity(index: number | string): void {
      this.products[index].quantity++
      this.updateLocalStorage()
    },

    decreaseProductQuantity(index: number | string): void {
      if (this.products[index].quantity <= 1) return
      this.products[index].quantity--
      this.updateLocalStorage()
    },

    removeFromCart(index: number | string): void {
      this.products.splice(index, 1)
      this.updateLocalStorage()
    },

    clearCart(): void {
      this.products = []
      this.updateLocalStorage()
    },

    updateLocalStorage(): void {
      localStorage.setItem(
        'cartProducts',
        JSON.stringify(
          this.products.map((item: CartProduct) => ({
            ...item,
            dates: [item.dates[0].toISOString(), item.dates[1].toISOString()],
          })),
        ),
      )
    },
  },
})
