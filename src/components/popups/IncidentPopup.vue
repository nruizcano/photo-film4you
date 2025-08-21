<script setup lang="ts">
import { computed, reactive } from 'vue'
import { useI18n } from 'vue-i18n'
import { useToast } from 'vue-toast-notification'

import { useUserStore } from '@/stores/user'
import { useSupabase } from '@/composables/useSupabase'
import { useShowTypeStatus } from '@/composables/useShowTypeStatus'

import { IncidentStatus, IncidentType, type Incident } from '@/models/Incident'
import { Popup, Action } from '@/models/Popup'

import ActionButton from '@/components/buttons/ActionButton.vue'

const { t } = useI18n()
const toast = useToast()

const userStore = useUserStore()

const { incidentServiceInstance } = useSupabase()

const { translateIncidentType, showIncidentStatus } = useShowTypeStatus()

const props = defineProps<{
  isOpen: boolean
  action: Action
  elem?: Partial<Incident>
  rentalId?: string
}>()
const emit = defineEmits(['close', 'done'])

const userId = computed<string>(() => {
  return userStore.getUserId as string
})

const input: Partial<Incident> = reactive(
  props.elem
    ? { ...props.elem }
    : {
        rental_id: props.rentalId,
        user_id: userId.value,
      },
)

const isEditing = computed(() => props.action === Action.edit)

const handleSubmit = async () => {
  const popup = new Popup(
    props.isOpen,
    props.action,
    input,
    incidentServiceInstance,
    null,
    t,
    toast,
    {
      createSuccess: 'incidentPopup.createSuccess',
      editSuccess: 'incidentPopup.editSuccess',
      elemAlreadyExists: 'incidentPopup.elemAlreadyExists',
    },
    emit,
  )
  popup.handleSubmit()
}

const closePopup = () => {
  emit('close')
}
</script>

<template>
  <div v-if="isOpen" class="popup-content">
    <form @submit.prevent="handleSubmit">
      <h1>
        {{ isEditing ? t('incidentPopup.updateIncidentStatus') : t('incidentPopup.tellUsAbout') }}
      </h1>

      <div v-if="!isEditing">
        <label for="type">{{ t('incidentPopup.type') }}</label>
        <select id="type" v-model="input.type" required>
          <option v-for="(label, value) in IncidentType" :key="value" :value="value">
            {{ translateIncidentType()[label] }}
          </option>
        </select>
      </div>

      <textarea
        v-if="!isEditing"
        class="w-full p-2 border rounded"
        v-model="input.description"
        :placeholder="t('incidentPopup.insertDescription')"
        required
      ></textarea>

      <div v-if="isEditing">
        <label for="status">{{ t('incidentPopup.status') }}</label>
        <select id="status" v-model="input.status" required>
          <option v-for="(label, value) in IncidentStatus" :key="value" :value="value">
            {{ showIncidentStatus()[label][0] }}
          </option>
        </select>
      </div>

      <div class="flex justify-end gap-2 mt-4">
        <ActionButton @click="closePopup" :msg="t('incidentPopup.cancel')" variant="red" />
        <ActionButton
          type="submit"
          :msg="isEditing ? t('incidentPopup.update') : t('incidentPopup.report')"
          variant="green"
        />
      </div>
    </form>
  </div>
</template>
