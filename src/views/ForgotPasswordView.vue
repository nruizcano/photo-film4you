<script setup lang="ts">
import { computed, reactive } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { useToast } from 'vue-toast-notification'

import { useHistoryStore } from '@/stores/history'
import { useSupabase } from '@/composables/useSupabase'

import type { User } from '@/models/User'

import ActionButton from '@/components/buttons/ActionButton.vue'

const { t } = useI18n()
const router = useRouter()
const toast = useToast()

const historyStore = useHistoryStore()

const { userServiceInstance } = useSupabase()

const routeToPush = computed(() => historyStore.getPrevRoute?.fullPath ?? '/')
const user = reactive<Partial<User>>({})

const handleSubmit = async () => {
  if (!user.email) return

  try {
    await userServiceInstance.changePassword(user.email)
    toast.success(t('forgotPasswordView.resetSuccess'))
    await router.push(routeToPush.value)
  } catch (error) {
    console.error('There was an error while resetting password: ', error)
    toast.error(t('forgotPasswordView.resetError'))
  }
}
</script>

<template>
  <main class="w-fill">
    <h1>{{ t('forgotPasswordView.resetPassword') }}</h1>

    <form @submit.prevent="handleSubmit">
      <div>
        <label for="email">
          {{ t('forgotPasswordView.email') }}
        </label>
        <input
          id="email"
          v-model="user.email"
          type="email"
          :placeholder="`${t('forgotPasswordView.insertEmail')}`"
          required
        />
      </div>

      <div class="mt-2 flex justify-between items-center">
        <router-link :to="routeToPush">
          {{ t('forgotPasswordView.goBack') }}
        </router-link>
        <ActionButton
          type="submit"
          :msg="t('forgotPasswordView.sendResetLink')"
          :variant="'blue'"
          class="self-end"
        />
      </div>
    </form>
  </main>
</template>
