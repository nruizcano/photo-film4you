<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'
import Rating from 'primevue/rating'

import { useSupabase } from '@/composables/useSupabase'
import { orderByDescending } from '@/utils/orderBy'
import { useUserStore } from '@/stores/user'
import { formatDate } from '@/utils/formatDate'

import type { Review } from '@/models/Review'
import type { User } from '@/models/User'
import type { Product } from '@/models/Product'
import { Action } from '@/models/Popup'

import LoadingSpinner from '@/components/LoadingSpinner.vue'
import UserInfoInTableCell from '@/components/containers/UserInfoInTableCell.vue'
import TrashBinButton from '@/components/buttons/TrashBinButton.vue'
import DeletePopup from '@/components/popups/DeletePopup.vue'

const route = useRoute()
const userStore = useUserStore()

const { t } = useI18n()

const {
  reviewServiceInstance,
  isLoading: isLoadingReviews,
  errMsg: errMsgReviews,
  elems: fetchedReviews,
  fetchAllReviews,
  fetchReviewById,
  fetchReviewsByUserId,
} = useSupabase()
const { elems: fetchedUser, fetchUserById } = useSupabase()
const { elems: fetchedProduct, fetchProductById } = useSupabase()

const isLoading = ref<boolean>(true)

const routeId = computed(() => {
  return route.params.id as string
})

const reviews = computed<Review[]>(() => {
  return routeId.value ? [fetchedReviews.value as Review] : (fetchedReviews.value as Review[])
})

const isAdminDashboard = computed(() => {
  return route.path.startsWith('/administrator-dashboard')
})

const getReviews = async () => {
  if (!userStore.isLoggedIn || !userStore.getUserId) return

  if (routeId.value) {
    await fetchReviewById(routeId.value)
  } else if (isAdminDashboard.value) {
    await fetchAllReviews()
  } else {
    await fetchReviewsByUserId(userStore.getUserId)
  }

  orderByDescending(reviews.value, 'created_at')
}

const reviewMap = ref<
  Record<
    string,
    {
      product: Product
      user: User
      rating: number
      comments: string | null
      created_at: Date
    }
  >
>({})

const productMap: Record<string, Product> = {}
const userMap: Record<string, User> = {}

const getReviewsData = async () => {
  const productPromises = []
  const userPromises = []

  for (const review of reviews.value) {
    if (!productMap[review.product_id]) {
      productPromises.push(
        fetchProductById(review.product_id).then(() => {
          productMap[review.product_id] = fetchedProduct.value as Product
        }),
      )
    }

    if (!userMap[review.user_id]) {
      userPromises.push(
        fetchUserById(review.user_id).then(() => {
          userMap[review.user_id] = fetchedUser.value as User
        }),
      )
    }
  }

  await Promise.all([...productPromises, ...userPromises])

  for (const review of reviews.value) {
    reviewMap.value[review.id] = {
      product: productMap[review.product_id],
      user: userMap[review.user_id],
      rating: review.rating,
      comments: review.comments,
      created_at: new Date(review.created_at),
    }
  }
}

const selected = ref()

const isDeletePopupOpen = ref<boolean>(false)
const isReviewDeleted = ref<boolean>(false)

const handleDeleteButtonClick = (id: string) => {
  selected.value = {
    id: id,
  }
  isDeletePopupOpen.value = !isDeletePopupOpen.value
}

watch(
  [() => route.path, isReviewDeleted],
  async ([, done]) => {
    await getReviews()
    await getReviewsData()
    isLoading.value = false

    if (done) isReviewDeleted.value = false
  },
  { immediate: true },
)
</script>

<template>
  <main>
    <h1>{{ t('reviewsView.reviews') }}</h1>

    <p v-if="errMsgReviews">{{ errMsgReviews }}</p>
    <LoadingSpinner v-else-if="isLoadingReviews" />
    <p v-else-if="reviews.length < 1">{{ t('reviewsView.noReviews') }}</p>

    <table v-else>
      <tr
        v-for="(review, id) in reviewMap"
        :key="id"
        :class="['py-6 items-center grid', isAdminDashboard ? 'grid-cols-5' : 'grid-cols-4']"
      >
        <td class="inline-flex gap-8 items-center">
          <TrashBinButton @click="handleDeleteButtonClick(id)" class="size-8 rounded-full" />
          <p>{{ formatDate(review.created_at) }}</p>
        </td>

        <UserInfoInTableCell v-if="isAdminDashboard" :user="review.user" />

        <td class="flex items-center">
          <router-link
            :to="`/products/${review.product.id}`"
            class="inline-flex gap-2 items-center"
          >
            <img :src="review.product.image" class="w-auto h-8 rounded-md" />
            <a>{{ review.product.name }}</a>
          </router-link>
        </td>

        <td>
          <Rating :model-value="review.rating" :stars="5" readonly />
        </td>

        <td>
          <p>{{ review.comments }}</p>
        </td>
      </tr>
    </table>

    <DeletePopup
      v-if="selected"
      :isOpen="isDeletePopupOpen"
      :action="Action.delete"
      :GenericServiceInstance="reviewServiceInstance"
      :elem="selected"
      @close="((isDeletePopupOpen = false), (selected = undefined))"
      @done="isReviewDeleted = true"
      class="popup-overlay"
    />
  </main>
</template>
