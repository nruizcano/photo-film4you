<script setup lang="ts">
import { computed, ref, onMounted, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'
import { useToast } from 'vue-toast-notification'
import Rating from 'primevue/rating'

import { useSupabase } from '@/composables/useSupabase'
import { useCartStore } from '@/stores/cart'
import { useUserStore } from '@/stores/user'
import { getAvailableItemsByDates } from '@/utils/getAvailableItemsByDates'
import { canUserReview } from '@/utils/userReview'
import { formatDate } from '@/utils/formatDate'
import { useShowTypeStatus } from '@/composables/useShowTypeStatus'

import { ProductStatus, type Product } from '@/models/Product'
import type { Item } from '@/models/Item'
import type { User } from '@/models/User'
import type { Review } from '@/models/Review'
import type { CartProduct } from '@/stores/cart'
import { Action } from '@/models/Popup'

import LoadingSpinner from '@/components/LoadingSpinner.vue'
import AddToWishlistButton from '@/components/buttons/AddToWishlistButton.vue'
import StatusIndicator from '@/components/StatusIndicator.vue'
import HorizontalDivider from '@/components/HorizontalDivider.vue'
import ActionButton from '@/components/buttons/ActionButton.vue'
import ReviewPopup from '@/components/popups/ReviewPopup.vue'

const { t } = useI18n()
const toast = useToast()
const route = useRoute()

const cartStore = useCartStore()
const userStore = useUserStore()

const {
  isLoading: isLoadingProduct,
  errMsg: errMsgProduct,
  elems: fetchedProduct,
  fetchProductById,
} = useSupabase()
const {
  isLoading: isLoadingReviews,
  errMsg: errMsgReviews,
  elems: fetchedReviews,
  fetchReviewsByProductId,
} = useSupabase()
const { elems: fetchedUser, fetchUserById } = useSupabase()
const { elems: fetchedPfp, fetchUserPfp } = useSupabase()

const { showProductStatus } = useShowTypeStatus()

const product = computed<Product>(() => {
  return fetchedProduct.value as Product
})
const reviews = computed<Review[]>(() => {
  return fetchedReviews.value as Review[]
})

const productId = route.params.id as string

const selectedDates = ref<[Date, Date]>()
const stock = ref<Item[] | undefined>(undefined)

const getStock = async () => {
  if (!selectedDates.value || !selectedDates.value[0] || !selectedDates.value[1]) return
  stock.value = await getAvailableItemsByDates(product.value.id, selectedDates.value)
}

const addToCart = () => {
  if (!selectedDates.value || selectedDates.value.length !== 2) {
    toast.error(t('productDetailsView.selectDates'))
    return
  }

  const cartProduct: CartProduct = {
    product: product.value,
    quantity: 1,
    dates: selectedDates.value,
  }

  if (cartStore.isProductInCart(cartProduct)) {
    toast.info(t('productDetailsView.alreadyInCart'))
    return
  }

  try {
    cartStore.addProductToCart(cartProduct)
    toast.success(t('productDetailsView.addToCartSuccess'))
  } catch (error) {
    console.error('There was an error while adding product to cart: ', error)
    toast.error(t('productDetailsView.addToCartError'))
  }
}

const productStatus = computed(() => {
  return showProductStatus()[
    stock.value === undefined
      ? ProductStatus.Unknown
      : stock.value.length <= 0
        ? ProductStatus.OutOfStock
        : stock.value.length < 5
          ? ProductStatus.LastUnits
          : ProductStatus.InStock
  ]
})

const userMap = ref<Record<string, User>>({})
const pfpMap = ref<Record<string, string>>({})

const setUsersInReviews = async () => {
  const fetchUserPromises = []
  const fetchPfpPromises = []

  for (const review of reviews.value) {
    fetchUserPromises.push(
      fetchUserById(review.user_id).then(() => {
        userMap.value[review.user_id] = fetchedUser.value as User
      }),
    )
    fetchPfpPromises.push(
      fetchUserPfp(review.user_id).then(() => {
        pfpMap.value[review.user_id] = fetchedPfp.value as string
      }),
    )
  }

  await Promise.all([...fetchUserPromises, ...fetchPfpPromises])
}

const isUserAllowedToReview = ref<boolean>(false)
const isReviewPosted = ref<boolean>(false)

const isPopupOpen = ref<boolean>(false)

onMounted(async () => {
  const toFetch = [
    fetchProductById(productId),
    fetchReviewsByProductId(productId).then(() => setUsersInReviews()),
  ]

  await Promise.all(toFetch)

  isUserAllowedToReview.value = await canUserReview(userStore.getUserId as string, productId)
})

watch(selectedDates, async () => {
  await getStock()
})

watch([() => route.path, isReviewPosted], async ([, done]) => {
  await fetchReviewsByProductId(productId)
  await setUsersInReviews()
  if (done) {
    isReviewPosted.value = false
    isUserAllowedToReview.value = await canUserReview(userStore.getUserId as string, productId)
  }
})
</script>

<template>
  <main>
    <LoadingSpinner v-if="isLoadingProduct" />
    <p v-else-if="errMsgProduct">{{ errMsgProduct }}</p>

    <div
      v-else-if="product"
      class="flex flex-col items-center justify-center px-16 lg:px-32 xl:px-48 2xl:px-64 w-full"
    >
      <img v-if="product.image" :src="product.image" width="500" class="rounded-md mb-6" />

      <h1 class="flex items-center gap-8">
        {{ product.name }}
        <AddToWishlistButton :elem="product" class="size-5" />
      </h1>

      <div class="grid grid-cols-2 gap-4 items-end">
        <span>
          <p>
            {{ t('productDetailsView.price') }}: {{ product.daily_price }} €
            <small> / {{ t('productDetailsView.day') }}</small>
          </p>
          <VueDatePicker
            v-model="selectedDates"
            :range="true"
            :enable-time-picker="false"
            :clearable="false"
            :min-date="new Date()"
            :action-row="{ showCancel: false }"
            :format="'dd/MM/yyyy'"
            :select-text="t('productDetailsView.select')"
            @update:model-value="(dates: [Date, Date]) => (selectedDates = dates)"
          />
        </span>

        <span
          v-if="selectedDates && stock !== undefined"
          class="flex flex-row items-center gap-4 min-w-fit"
        >
          <button v-if="stock.length > 0" @click="addToCart" class="px-2 py-1">Add to cart</button>
          <StatusIndicator :msg="productStatus[0]" :variant="productStatus[1]" />
        </span>
      </div>

      <p class="flex mt-16 w-3/4 text-center justify-center">
        {{ product.description }}
      </p>

      <HorizontalDivider class="my-24" />

      <div class="w-full">
        <h2 class="flex justify-center mb-12 text-2xl">
          {{ t('productDetailsView.hearFromCustomers') }}
        </h2>

        <ActionButton
          v-if="isUserAllowedToReview"
          :msg="t('productDetailsView.postReview')"
          variant="green"
          @click="isPopupOpen = true"
          class="mb-2"
        />

        <ReviewPopup
          :isOpen="isPopupOpen"
          :action="Action.create"
          :productId="product.id"
          @close="((isPopupOpen = false), (productId = ''))"
          @done="isReviewPosted = true"
          class="popup-overlay"
        />

        <section>
          <LoadingSpinner v-if="isLoadingReviews" />
          <p v-else-if="errMsgReviews">{{ errMsgReviews }}</p>

          <ul v-else-if="reviews" class="flex flex-col gap-12">
            <p v-if="reviews.length < 1">{{ t('productDetailsView.noReviews') }}</p>
            <li
              v-for="review in reviews"
              :key="review.id"
              class="flex flex-col lg:items-end lg:flex-row gap-6"
            >
              <span
                v-if="userMap[review.user_id]"
                class="flex flex-col gap-2 min-w-fit items-center justify-center"
              >
                <img :src="pfpMap[review.user_id]" class="size-12 rounded-full" />
                <p>{{ userMap[review.user_id].full_name }}</p>
              </span>

              <span class="flex flex-col w-full h-auto gap-2">
                <p class="flex justify-end text-sm italic">{{ formatDate(review.created_at) }}</p>
                <div
                  class="flex flex-col gap-3 border-2 border-gray-400 dark:border-slate-700 p-6 rounded-3xl"
                >
                  <Rating :model-value="review.rating" :stars="5" readonly />
                  <p>{{ review.comments }}</p>
                </div>
              </span>
            </li>
          </ul>
        </section>
      </div>
    </div>
  </main>
</template>
