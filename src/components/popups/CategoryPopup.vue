<script setup lang="ts">
import { computed, reactive, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { useToast } from 'vue-toast-notification'

import { useSupabase } from '@/composables/useSupabase'

import type { Category } from '@/models/Category'
import { Popup, Action } from '@/models/Popup'

import ActionButton from '@/components/buttons/ActionButton.vue'

const { t } = useI18n()
const toast = useToast()

const {
  categoryServiceInstance,
  isLoading: isLoadingParents,
  errMsg: errMsgParents,
  elems: fetchedParents,
  fetchParentCategories,
} = useSupabase()

const props = defineProps<{ isOpen: boolean; action: Action; elem?: Category }>()
const emit = defineEmits(['close', 'done'])

const parents = computed<Category[]>(() => {
  return fetchedParents.value as Category[]
})

const input: Partial<Category> = reactive(props.elem ? { ...props.elem } : {})

const handleSubmit = async () => {
  const popup = new Popup(
    props.isOpen,
    props.action,
    input,
    categoryServiceInstance,
    'name',
    t,
    toast,
    {
      createSuccess: 'categoryPopup.createSuccess',
      editSuccess: 'categoryPopup.editSuccess',
      elemAlreadyExists: 'categoryPopup.elemAlreadyExists',
    },
    emit,
  )
  popup.handleSubmit()
}

const closePopup = () => {
  emit('close')
}

onMounted(async () => {
  await fetchParentCategories()
})
</script>

<template>
  <div v-if="isOpen" class="popup-content">
    <form @submit.prevent="handleSubmit">
      <h1>
        {{ props.elem ? t('categoryPopup.editCategory') : t('categoryPopup.newCategory') }}
      </h1>

      <div>
        <label for="name">{{ t('categoryPopup.name') }}</label>
        <input
          id="name"
          type="text"
          v-model="input.name"
          :placeholder="t('categoryPopup.insertName') || (input.name as string)"
          required
        />
      </div>

      <div>
        <label for="description">{{ t('categoryPopup.description') }}</label>
        <textarea
          id="description"
          v-model="input.description"
          rows="2"
          :placeholder="(input.description as string) || t('categoryPopup.insertDescription')"
        ></textarea>
      </div>

      <div>
        <label for="parent_id">{{ t('categoryPopup.parentId') }}</label>
        <select id="parent_id" v-model="input.parent_id" :disabled="isLoadingParents">
          <option v-if="errMsgParents" :value="null">{{ errMsgParents }}</option>
          <option v-else :value="null">-</option>
          <option v-for="parent in parents" :key="parent.id" :value="parent.id">
            {{ parent.name }}
          </option>
        </select>
      </div>

      <div class="flex justify-end gap-2 mt-4">
        <ActionButton @click="closePopup" :msg="t('categoryPopup.cancel')" variant="red" />
        <ActionButton
          type="submit"
          :msg="props.action === Action.edit ? t('categoryPopup.edit') : t('categoryPopup.create')"
          variant="green"
        />
      </div>
    </form>
  </div>
</template>
