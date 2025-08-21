<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'

import { useSupabase } from '@/composables/useSupabase'
import { hasUserRentedAndCompletedRental, hasUserReviewed } from '@/utils/userReview'
import { useUserStore } from '@/stores/user'
import { formatDate } from '@/utils/formatDate'
import { useShowTypeStatus } from '@/composables/useShowTypeStatus'
import { useToggleExpand } from '@/composables/useToggleExpand'
import { orderByDescending } from '@/utils/orderBy'

import type { Product } from '@/models/Product'
import { type Rental, RentalStatus } from '@/models/Rental'
import type { User } from '@/models/User'
import { type Review, ReviewStatus } from '@/models/Review'
import { type Incident } from '@/models/Incident'
import { Action } from '@/models/Popup'

import LoadingSpinner from '@/components/LoadingSpinner.vue'
import UserInfoInTableCell from '@/components/containers/UserInfoInTableCell.vue'
import TrashBinButton from '@/components/buttons/TrashBinButton.vue'
import DeletePopup from '@/components/popups/DeletePopup.vue'
import IncidentPopup from '@/components/popups/IncidentPopup.vue'
import StatusIndicator from '@/components/StatusIndicator.vue'

import dropdownClosedIcon from '@/assets/icons/dropdownClosed.svg'
import dropdownOpenedIcon from '@/assets/icons/dropdownOpened.svg'

const route = useRoute()
const userStore = useUserStore()

const { t } = useI18n()

const { expanded, toggleExpand } = useToggleExpand()

const {
  rentalServiceInstance,
  errMsg: errMsgRentals,
  elems: fetchedRentals,
  fetchRentalById,
  fetchAllRentals,
  fetchRentalsByUserId,
} = useSupabase()
const { elems: fetchedUser, fetchUserById } = useSupabase()
const { elems: fetchedProduct, fetchProductById } = useSupabase()
const { elems: fetchedReview, fetchReviewByProductIdAndUserId } = useSupabase()
const { incidentServiceInstance, elems: fetchedIncident, fetchIncidentByRentalId } = useSupabase()

const { showRentalStatus, showReviewStatus, showIncidentStatus } = useShowTypeStatus()

const isLoading = ref<boolean>(true)

const routeId = computed(() => {
  return route.params.id as string
})

const rentals = computed<Rental[]>(() => {
  return routeId.value ? [fetchedRentals.value as Rental] : (fetchedRentals.value as Rental[])
})

const isAdminDashboard = computed(() => {
  return route.path.startsWith('/administrator-dashboard')
})

const getRentals = async () => {
  if (!userStore.isLoggedIn || !userStore.getUserId) return

  if (routeId.value) {
    await fetchRentalById(routeId.value)
  } else if (isAdminDashboard.value) {
    await fetchAllRentals()
  } else {
    await fetchRentalsByUserId(userStore.getUserId)
  }

  orderByDescending(rentals.value, 'date_from')
}

const rentalMap = ref<
  Record<
    string,
    {
      user: User
      product: Product
      items: string[]
      dateFrom: Date
      dateTo: Date
      review: Review
      incident: Incident
      reviewStatus: (typeof ReviewStatus)[keyof typeof ReviewStatus]
      rentalStatus: (typeof RentalStatus)[keyof typeof RentalStatus]
    }
  >
>({})

const userMap: Record<string, User> = {}
const productMap: Record<string, Product> = {}
const reviewMap: Record<string, Review> = {}
const incidentMap: Record<string, Incident> = {}

const getRentalsData = async () => {
  const userPromises = []
  const productPromises = []
  const reviewPromises = []
  const incidentPromises = []

  for (const rental of rentals.value) {
    if (!userMap[rental.user_id]) {
      userPromises.push(
        fetchUserById(rental.user_id).then(() => {
          userMap[rental.user_id] = fetchedUser.value as User
        }),
      )
    }

    if (!productMap[rental.product_id]) {
      productPromises.push(
        fetchProductById(rental.product_id).then(() => {
          productMap[rental.product_id] = fetchedProduct.value as Product
        }),
      )
    }

    if (!reviewMap[rental.id]) {
      reviewPromises.push(
        fetchReviewByProductIdAndUserId(rental.product_id, rental.user_id).then(() => {
          const reviews = fetchedReview.value as Review
          if (!reviews) {
            reviewMap[rental.id] = reviews
          }
        }),
      )
    }

    if (!incidentMap[rental.id]) {
      incidentPromises.push(
        fetchIncidentByRentalId(rental.id).then(() => {
          const incidents = fetchedIncident.value as Incident[]
          if (incidents.length > 0) {
            incidentMap[rental.id] = incidents[0]
          }
        }),
      )
    }
  }

  await Promise.all([...userPromises, ...productPromises, ...reviewPromises, ...incidentPromises])

  const today = new Date()
  for (const rental of rentals.value) {
    const from = new Date(rental.date_from)
    const to = new Date(rental.date_to)

    const completedRental = await hasUserRentedAndCompletedRental(rental.user_id, rental.product_id)
    const reviewed = await hasUserReviewed(rental.user_id, rental.product_id)

    rentalMap.value[rental.id] = {
      user: userMap[rental.user_id],
      product: productMap[rental.product_id],
      items: rental.items,
      dateFrom: from,
      dateTo: to,
      review: reviewMap[rental.id],
      incident: incidentMap[rental.id],
      reviewStatus: completedRental
        ? reviewed
          ? ReviewStatus.Reviewed
          : ReviewStatus.NotReviewed
        : !reviewed
          ? ReviewStatus.CantReview
          : ReviewStatus.Unknown,
      rentalStatus:
        from > today
          ? RentalStatus.Requested
          : today <= to
            ? RentalStatus.InProgress
            : today > to
              ? RentalStatus.Completed
              : RentalStatus.Unknown,
    }
  }
}

const selected = ref()

const isDeletePopupOpen = ref<boolean>(false)
const isIncidentPopupOpen = ref<boolean>(false)

const isRentalDeleted = ref<boolean>(false)
const isIncidentSent = ref<boolean>(false)

const handleDeleteButtonClick = (id: string) => {
  selected.value = {
    id: id,
  }
  isDeletePopupOpen.value = !isDeletePopupOpen.value
}

const handleHelpButtonClick = (id: string) => {
  selected.value = {
    id: id,
  }
  isIncidentPopupOpen.value = !isIncidentPopupOpen.value
}

watch(
  [() => route.path, isRentalDeleted, isIncidentSent],
  async ([, done]) => {
    await getRentals()
    await getRentalsData()
    isLoading.value = false

    if (routeId.value) {
      toggleExpand(routeId.value)
    }

    if (done) {
      isRentalDeleted.value = false
      isIncidentSent.value = false
    }
  },
  { immediate: true },
)
</script>

<template>
  <main class="flex flex-col w-full">
    <h1 class="flex justify-center">{{ t('rentalsView.rentalRequests') }}</h1>

    <p v-if="errMsgRentals">{{ errMsgRentals }}</p>
    <LoadingSpinner v-else-if="isLoading" />
    <p v-else-if="rentals.length < 1">{{ t('rentalsView.noRentals') }}</p>

    <table v-else>
      <tr
        v-for="(rental, id) in rentalMap"
        :key="id"
        :class="[
          'table-dividers py-4 items-center grid',
          isAdminDashboard ? 'grid-cols-5' : 'grid-cols-4',
        ]"
      >
        <td @click="toggleExpand(id)" class="cursor-pointer flex items-center gap-6">
          <img
            :src="expanded[id] ? dropdownOpenedIcon : dropdownClosedIcon"
            class="size-4 inline-block opacity-70 dark:invert dark:opacity-100"
            alt="Toggle Icon"
          />
          <span>{{ formatDate(rental.dateFrom) }} - {{ formatDate(rental.dateTo) }}</span>
        </td>

        <UserInfoInTableCell v-if="isAdminDashboard" :user="rental.user" />

        <td class="flex justify-center">
          <router-link
            v-if="rental.review && rental.review.id"
            :to="{
              name: isAdminDashboard ? 'get-review' : 'get-my-review',
              params: { id: rental.review.id },
            }"
          >
            <StatusIndicator
              :msg="showReviewStatus()[rental.reviewStatus][0]"
              :variant="showReviewStatus()[rental.reviewStatus][1]"
            />
          </router-link>
          <StatusIndicator
            v-else
            :msg="showReviewStatus()[rental.reviewStatus][0]"
            :variant="showReviewStatus()[rental.reviewStatus][1]"
          />
        </td>

        <td class="flex justify-center">
          <router-link
            :to="{
              name: isAdminDashboard ? 'get-incident' : 'get-my-incident',
              params: { id: rental.incident.id },
            }"
            v-if="rental.incident && rental.incident.id"
          >
            <StatusIndicator
              v-if="rental.incident.status"
              :msg="showIncidentStatus()[rental.incident.status][0]"
              :variant="showIncidentStatus()[rental.incident.status][1]"
            />
            <span v-else>{{ rental.incident.status }}</span>
          </router-link>
          <button
            v-else-if="
              rental.rentalStatus !== RentalStatus.Completed &&
              rental.rentalStatus !== RentalStatus.Unknown
            "
            @click="handleHelpButtonClick(id)"
            class="px-3 size-8"
          >
            {{ t('rentalsView.help') }}
          </button>
          <p v-else>
            {{ t('rentalsView.noIncident') }}
          </p>
        </td>

        <td class="flex gap-8">
          <StatusIndicator
            v-if="rental.dateFrom && rental.dateTo"
            :msg="showRentalStatus()[rental.rentalStatus][0]"
            :variant="showRentalStatus()[rental.rentalStatus][1]"
          />
          <TrashBinButton
            v-if="!rental.incident"
            @click="handleDeleteButtonClick(id)"
            class="flex size-8 rounded-full"
          />
        </td>

        <transition name="dropdown">
          <ul
            v-if="expanded[id]"
            class="flex flex-col gap-4 mt-1 ml-2 pl-10 py-4 border-l-2 border-gray-400 w-full"
          >
            <li>
              <router-link :to="`/products/${rental.product.id}`" class="text-lg font-bold">
                {{ rental.product.name }}
              </router-link>

              <ul class="flex flex-col mt-1 ml-10 gap-1 list-disc">
                <li v-for="(item_id, index) in rental.items" :key="index" class="pl-4">
                  {{ item_id }}
                </li>
              </ul>
            </li>
          </ul>
        </transition>
      </tr>
    </table>

    <div v-if="selected">
      <DeletePopup
        :isOpen="isDeletePopupOpen"
        :action="Action.delete"
        :GenericServiceInstance="rentalServiceInstance"
        :elem="selected"
        @close="((isDeletePopupOpen = false), (selected = undefined))"
        @done="isRentalDeleted = true"
        class="popup-overlay"
      />

      <IncidentPopup
        :isOpen="isIncidentPopupOpen"
        :action="Action.create"
        :rentalId="selected.id"
        :GenericServiceInstance="incidentServiceInstance"
        @close="((isIncidentPopupOpen = false), (selected = undefined))"
        @done="isIncidentSent = true"
        class="popup-overlay"
      />
    </div>
  </main>
</template>
