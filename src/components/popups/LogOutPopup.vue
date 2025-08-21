<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { useToast } from 'vue-toast-notification'

import { useUserStore } from '@/stores/user'
import { useHistoryStore } from '@/stores/history'

import ActionButton from '@/components/buttons/ActionButton.vue'

const { t } = useI18n()
const router = useRouter()
const toast = useToast()

const userStore = useUserStore()
const historyStore = useHistoryStore()

defineProps<{
  isOpen: boolean
}>()
const emit = defineEmits(['close'])

const handleSubmit = async () => {
  closePopup()
  await userStore.logout()
  toast.info(t('logOutPopup.logOutMsg'))
  router.push(historyStore.getPrevRoute?.fullPath ?? '/')
}

const closePopup = () => {
  emit('close')
}
</script>

<template>
  <div v-if="isOpen" class="popup-content">
    <form @submit.prevent="handleSubmit">
      <h1>{{ t('logOutPopup.areYouSure') }}</h1>

      <div class="flex justify-end gap-2 mt-4">
        <ActionButton @click="closePopup" :msg="t('logOutPopup.no')" variant="red" />
        <ActionButton type="submit" :msg="t('logOutPopup.yes')" variant="blue" />
      </div>
    </form>
  </div>
</template>
