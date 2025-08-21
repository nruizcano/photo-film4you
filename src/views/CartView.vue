<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { useToast } from 'vue-toast-notification'
import { useDebounceFn } from '@vueuse/core'

import { useCartStore, type CartProduct } from '@/stores/cart'
import { useUserStore } from '@/stores/user'
import { useSupabase } from '@/composables/useSupabase'
import { getAvailableItemsByDates } from '@/utils/getAvailableItemsByDates'

import type { Rental } from '@/models/Rental'

import ActionButton from '@/components/buttons/ActionButton.vue'
import TrashBinButton from '@/components/buttons/TrashBinButton.vue'

const { t } = useI18n()
const toast = useToast()
const router = useRouter()

const cartStore = useCartStore()
const userStore = useUserStore()

const { rentalServiceInstance } = useSupabase()

const productsInCart = ref<CartProduct[]>(cartStore.products)

const userId = computed<string>(() => {
  return userStore.getUserId as string
})

const updateProducts = async () => {
  const currDate = new Date()

  const updatePromises = productsInCart.value.map(async (productInCart, index) => {
    const { dates, quantity, product } = productInCart
    let [startDate, endDate] = dates

    if (startDate < currDate) startDate = currDate
    if (endDate < currDate) endDate = currDate

    if (startDate !== dates[0] || endDate !== dates[1]) {
      cartStore.setProductDates(index, [startDate, endDate])
    }

    const availableItems = await getAvailableItemsByDates(product.id, [startDate, endDate])
    const stock = availableItems.length

    if (stock < quantity) {
      cartStore.setProductQuantity(index, Math.max(stock, 0))
      if (stock === 0) cartStore.removeFromCart(index)
    }
  })

  await Promise.all(updatePromises)
}

const increaseQuantity = useDebounceFn(async (index: number) => {
  const cartProduct = cartStore.products[index]
  const newQuantity = cartProduct.quantity + 1

  const stock = await getAvailableItemsByDates(cartProduct.product.id, cartProduct.dates)

  if (stock.length < newQuantity) {
    toast.error(t('cartView.notEnoughStock'))
    return
  }

  cartStore.increaseProductQuantity(index)
}, 300)

const decreaseQuantity = useDebounceFn((index: number) => {
  cartStore.decreaseProductQuantity(index)
}, 300)

const checkout = async () => {
  if (!userStore.isLoggedIn || !userId.value) {
    router.push('/login')
    return
  }

  for (let index = productsInCart.value.length - 1; index >= 0; index--) {
    const productInCart = productsInCart.value[index]
    const { dates, quantity, product } = productInCart
    const [startDate, endDate] = dates

    if (!startDate || !endDate || !quantity || !product) {
      console.error('There was an error while getting the product in cart data')
      toast.error(t('cartView.createRentalError'))
      return
    }

    try {
      const stock = await getAvailableItemsByDates(product.id, dates)

      if (stock.length < quantity) {
        toast.error(`${product.name}: ${t('cartView.notEnoughStock')}`)
        await updateProducts()
        return
      }

      const newRental: Partial<Rental> = {
        user_id: userId.value,
        product_id: product.id,
        date_from: startDate,
        date_to: endDate,
        items: stock.slice(0, quantity).map((item) => item.serial_number),
      }

      await rentalServiceInstance.create(newRental as Rental)
      toast.success(`${product.name}: ${t('cartView.createRentalSuccess')}`)

      cartStore.removeFromCart(index)
    } catch (error) {
      console.error('There was an error while creating the rental request: ', error)
      toast.error(`${product.name}: ${t('cartView.createRentalError')}`)
    }
  }

  await router.push('/account/rental-requests')
}

watch(
  cartStore.products,
  async () => {
    await updateProducts()
  },
  { immediate: true, deep: true },
)
</script>

<template>
  <main>
    <h1 class="flex justify-center">{{ t('cartView.cart') }}</h1>

    <button @click="cartStore.clearCart()" class="basic-button self-end gap-1 pr-2 mb-2">
      <TrashBinButton class="size-9 rounded-l-sm" />
      {{ t('cartView.clearCart') }}
    </button>

    <section class="catalog-elements-section mb-5">
      <table class="table-fixed">
        <tr
          v-for="(cartProducts, index) in cartStore.products"
          :key="cartProducts.product.id"
          class="grid grid-cols-6"
        >
          <td>
            <router-link :to="`/products/${cartProducts.product.id}`" class="text-lg">
              {{ cartProducts.product.name }}
            </router-link>
          </td>

          <td class="flex gap-2">
            {{ cartProducts.product.daily_price }} €<small> / {{ t('cartView.day') }}</small>
          </td>

          <td class="flex gap-2">
            <div>
              <button @click="decreaseQuantity(index)" class="mini-button">-</button>
              {{ cartProducts.quantity }}
              <button @click="increaseQuantity(index)" class="mini-button">+</button>
            </div>
            {{ t('cartView.quantity') }}
          </td>

          <td>
            <TrashBinButton class="size-8 rounded-sm" @click="cartStore.removeFromCart(index)" />
          </td>

          <td>
            <VueDatePicker
              v-model="cartStore.products[index].dates"
              :range="true"
              :enable-time-picker="false"
              :clearable="false"
              :min-date="new Date()"
              :action-row="{ showCancel: false }"
              :format="'dd/MM/yyyy'"
              :select-text="t('cartView.select')"
              @update:model-value="(dates: [Date, Date]) => cartStore.setProductDates(index, dates)"
            />
          </td>

          <td class="justify-end text-xl font-semibold">
            {{ cartStore.getProductsTotalPrice[index] }} €
          </td>
        </tr>
      </table>
    </section>

    <div class="flex flex-row items-center justify-end w-full gap-16">
      <span class="flex items-end justify-end text-2xl">
        {{ t('cartView.total') }}: {{ cartStore.getCartTotalPrice }} €
      </span>
      <ActionButton @click="checkout" :msg="t('cartView.proceedToCheckout')" :variant="'green'" />
    </div>
  </main>
</template>

<style scoped>
span {
  font-weight: 600;
}

td {
  display: flex;
  align-items: center;
  padding: 1.5rem;
}
</style>
