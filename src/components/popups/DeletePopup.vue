<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { useToast } from 'vue-toast-notification'

import { GenericService } from '@/api/services/GenericService'

import { Popup, type Action } from '@/models/Popup'

import ActionButton from '@/components/buttons/ActionButton.vue'

const { t } = useI18n()
const toast = useToast()

const props = defineProps<{
  isOpen: boolean
  action: Action
  elem: Partial<unknown>
  GenericServiceInstance: GenericService<{ id: string }>
}>()
const emit = defineEmits(['close', 'done'])

const handleSubmit = async () => {
  const popup = new Popup(
    props.isOpen,
    props.action,
    props.elem,
    props.GenericServiceInstance,
    'name',
    t,
    toast,
    {
      createSuccess: '',
      editSuccess: '',
      elemAlreadyExists: '',
    },
    emit,
  )
  popup.handleSubmit()
}

const closePopup = () => {
  emit('done')
  emit('close')
}
</script>

<template>
  <div v-if="isOpen" class="popup-content">
    <form @submit.prevent="handleSubmit">
      <h1>{{ t('deletePopup.areYouSure') }}</h1>

      <div class="flex justify-end gap-2 mt-4">
        <ActionButton @click="closePopup" :msg="t('deletePopup.cancel')" variant="blue" />
        <ActionButton type="submit" :msg="t('deletePopup.delete')" variant="red" />
      </div>
    </form>
  </div>
</template>
