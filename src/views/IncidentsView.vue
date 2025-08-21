<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'

import { useSupabase } from '@/composables/useSupabase'
import { orderByDescending } from '@/utils/orderBy'
import { useUserStore } from '@/stores/user'
import { formatDate } from '@/utils/formatDate'
import { useShowTypeStatus } from '@/composables/useShowTypeStatus'

import { type Incident, IncidentStatus, IncidentType } from '@/models/Incident'
import type { Rental } from '@/models/Rental'
import type { User } from '@/models/User'
import { Action } from '@/models/Popup'

import LoadingSpinner from '@/components/LoadingSpinner.vue'
import UserInfoInTableCell from '@/components/containers/UserInfoInTableCell.vue'
import StatusIndicator from '@/components/StatusIndicator.vue'
import IncidentPopup from '@/components/popups/IncidentPopup.vue'

const route = useRoute()
const userStore = useUserStore()

const { t } = useI18n()

const {
  incidentServiceInstance,
  errMsg: errMsgIncidents,
  elems: fetchedIncidents,
  fetchIncidentById,
  fetchAllIncidents,
  fetchIncidentsByUserId,
} = useSupabase()
const { elems: fetchedUser, fetchUserById } = useSupabase()
const { elems: fetchedRental, fetchRentalById } = useSupabase()

const { translateIncidentType, showIncidentStatus } = useShowTypeStatus()

const isLoading = ref<boolean>(true)

const routeId = computed(() => {
  return route.params.id as string
})

const incidents = computed<Incident[]>(() => {
  return routeId.value
    ? [fetchedIncidents.value as Incident]
    : (fetchedIncidents.value as Incident[])
})

const isAdminDashboard = computed(() => {
  return route.path.startsWith('/administrator-dashboard')
})

const getIncidents = async () => {
  if (!userStore.isLoggedIn || !userStore.getUserId) return

  if (routeId.value) {
    await fetchIncidentById(routeId.value)
  } else if (isAdminDashboard.value) {
    await fetchAllIncidents()
  } else {
    await fetchIncidentsByUserId(userStore.getUserId)
  }

  orderByDescending(incidents.value, 'created_at')
}

const incidentMap = ref<
  Record<
    string,
    {
      rental: Rental
      user: User
      type: IncidentType
      description: string
      status: IncidentStatus
      created_at: Date
    }
  >
>({})

const rentalMap: Record<string, Rental> = {}
const userMap: Record<string, User> = {}

const getIncidentsData = async () => {
  const rentalPromises = []
  const userPromises = []

  for (const incident of incidents.value) {
    if (!rentalMap[incident.rental_id]) {
      rentalPromises.push(
        fetchRentalById(incident.rental_id).then(() => {
          rentalMap[incident.rental_id] = fetchedRental.value as Rental
        }),
      )
    }

    if (!userMap[incident.user_id]) {
      userPromises.push(
        fetchUserById(incident.user_id).then(() => {
          userMap[incident.user_id] = fetchedUser.value as User
        }),
      )
    }
  }

  await Promise.all([...rentalPromises, ...userPromises])

  for (const incident of incidents.value) {
    incidentMap.value[incident.id] = {
      rental: rentalMap[incident.rental_id],
      user: userMap[incident.user_id],
      type: incident.type,
      description: incident.description,
      status: incident.status,
      created_at: new Date(incident.created_at),
    }
  }
}

const selected = ref<Partial<Incident>>()

const isIncidentPopupOpen = ref<boolean>(false)
const isIncidentUpdated = ref(false)

const handleStatusChange = (id: string, status: IncidentStatus) => {
  selected.value = {
    id,
    status,
  }
  isIncidentPopupOpen.value = !isIncidentPopupOpen.value
}

watch(
  [() => route.path, isIncidentUpdated],
  async ([, done]) => {
    await getIncidents()
    await getIncidentsData()
    isLoading.value = false

    if (done) isIncidentUpdated.value = false
  },
  { immediate: true },
)
</script>

<template>
  <main>
    <h1>{{ t('incidentsView.incidents') }}</h1>

    <p v-if="errMsgIncidents">{{ errMsgIncidents }}</p>
    <LoadingSpinner v-else-if="isLoading" />
    <p v-else-if="incidents.length < 1">{{ t('incidentsView.noIncidents') }}</p>

    <table v-else>
      <tr
        v-for="(incident, id) in incidentMap"
        :key="id"
        :class="['py-6 items-center grid', isAdminDashboard ? 'grid-cols-6' : 'grid-cols-5']"
      >
        <td>
          <p>{{ formatDate(incident.created_at) }}</p>
        </td>

        <UserInfoInTableCell v-if="isAdminDashboard" :user="incident.user" />

        <td>
          <p>{{ translateIncidentType()[incident.type] }}</p>
        </td>

        <td class="flex items-start">
          <p>{{ incident.description }}</p>
        </td>

        <td class="flex justify-center">
          <StatusIndicator
            :msg="showIncidentStatus()[incident.status][0]"
            :variant="showIncidentStatus()[incident.status][1]"
            @click="isAdminDashboard ? handleStatusChange(id, incident.status) : null"
            class="cursor-pointer"
          />
        </td>

        <td class="flex justify-center">
          <router-link
            :to="{
              name: isAdminDashboard ? 'get-rental-request' : 'get-my-rental-request',
              params: { id: incident.rental.id },
            }"
            class="cursor-pointer"
          >
            <a>{{ t('incidentsView.goToRental') }}</a>
          </router-link>
        </td>
      </tr>
    </table>

    <IncidentPopup
      v-if="selected"
      :isOpen="isIncidentPopupOpen"
      :action="Action.edit"
      :GenericServiceInstance="incidentServiceInstance"
      :elem="selected"
      @close="((isIncidentPopupOpen = false), (selected = undefined))"
      @done="isIncidentUpdated = true"
      class="popup-overlay"
    />
  </main>
</template>
