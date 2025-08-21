<script setup lang="ts">
import { computed, reactive } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'
import { useToast } from 'vue-toast-notification'
import Rating from 'primevue/rating'

import { useUserStore } from '@/stores/user'
import { useSupabase } from '@/composables/useSupabase'

import type { Review } from '@/models/Review'
import { Popup, type Action } from '@/models/Popup'

import ActionButton from '@/components/buttons/ActionButton.vue'

const { t } = useI18n()
const toast = useToast()
const route = useRoute()

const userStore = useUserStore()

const { reviewServiceInstance } = useSupabase()

const props = defineProps<{ isOpen: boolean; action: Action; elem?: Review }>()
const emit = defineEmits(['close', 'done'])

const productId = computed<string>(() => {
  return route.params.id as string
})

const userId = computed<string>(() => {
  return userStore.getUserId as string
})

const input: Partial<Review> = reactive(
  props.elem
    ? { ...props.elem }
    : {
        user_id: userId.value,
        product_id: productId.value,
      },
)

const handleSubmit = async () => {
  const popup = new Popup(
    props.isOpen,
    props.action,
    input,
    reviewServiceInstance,
    null,
    t,
    toast,
    {
      createSuccess: 'reviewPopup.createSuccess',
      editSuccess: 'reviewPopup.editSuccess',
      elemAlreadyExists: 'reviewPopup.elemAlreadyExists',
    },
    emit,
  )
  popup.handleSubmit()
}

const closePopup = () => {
  emit('close')
  input.comments = undefined
  input.rating = undefined
}
</script>

<template>
  <div v-if="isOpen" class="popup-content">
    <form @submit.prevent="handleSubmit">
      <h1>{{ t('reviewPopup.giveOpinion') }}</h1>

      <Rating v-model="input.rating" aria-required="true" />

      <textarea
        class="w-full p-2 border rounded"
        v-model="input.comments"
        :placeholder="t('reviewPopup.insertComments')"
      ></textarea>

      <div class="flex justify-end gap-2 mt-4">
        <ActionButton @click="closePopup" :msg="t('reviewPopup.cancel')" variant="red" />
        <ActionButton type="submit" :msg="t('reviewPopup.post')" variant="green" />
      </div>
    </form>
  </div>
</template>
