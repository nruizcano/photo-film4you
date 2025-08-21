<script setup lang="ts">
import { computed, reactive, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { useToast } from 'vue-toast-notification'

import { useSupabase } from '@/composables/useSupabase'

import type { Category } from '@/models/Category'
import type { Product } from '@/models/Product'
import { Popup, Action } from '@/models/Popup'

import ActionButton from '@/components/buttons/ActionButton.vue'

const { t } = useI18n()
const toast = useToast()

const {
  productServiceInstance,
  isLoading: isLoadingCategories,
  errMsg: errMsgCategories,
  elems: fetchedCategories,
  fetchAllCategories,
} = useSupabase()

const props = defineProps<{ isOpen: boolean; action: Action; elem?: Product }>()
const emit = defineEmits(['close', 'done'])

const categories = computed<Category[]>(() => {
  return fetchedCategories.value as Category[]
})

const input: Partial<Product> = reactive(props.elem ? { ...props.elem } : {})

const handleFileInput = async (event: Event) => {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (!file || !input.id) return

  try {
    const imageUrl = await productServiceInstance.uploadImage(file)
    input.image = imageUrl
  } catch (error) {
    console.error('There was an error while uploading image: ', error)
    toast.error(t('productPopup.uploadImageError'))
  }
}

const handleSubmit = async () => {
  const popup = new Popup(
    props.isOpen,
    props.action,
    input,
    productServiceInstance,
    'name',
    t,
    toast,
    {
      createSuccess: 'productPopup.createSuccess',
      editSuccess: 'productPopup.editSuccess',
      elemAlreadyExists: 'productPopup.elemAlreadyExists',
    },
    emit,
  )
  popup.handleSubmit()
}

const closePopup = () => {
  emit('close')
}

onMounted(async () => {
  await fetchAllCategories()
})
</script>

<template>
  <div v-if="isOpen" class="popup-content">
    <form @submit.prevent="handleSubmit">
      <h1>
        {{ props.elem ? t('productPopup.editProduct') : t('productPopup.newProduct') }}
      </h1>

      <div>
        <label for="name">
          {{ t('productPopup.name') }}
        </label>
        <input
          id="name"
          type="text"
          v-model="input.name"
          :placeholder="t('productPopup.insertName') || (input.name as string)"
          required
        />
      </div>

      <div>
        <label for="description">
          {{ t('productPopup.description') }}
        </label>
        <textarea
          id="description"
          v-model="input.description"
          rows="2"
          :placeholder="t('productPopup.insertDescription') || (input.description as string)"
        ></textarea>
      </div>

      <div>
        <label for="daily_price">
          {{ t('productPopup.dailyPrice') }}
        </label>
        <input
          id="daily_price"
          type="number"
          v-model.number="input.daily_price"
          step="any"
          :placeholder="t('productPopup.insertDailyPrice') || input.daily_price?.toString()"
          required
        />
      </div>

      <div class="inline-flex justify-between">
        <span>
          <label for="brand">
            {{ t('productPopup.brand') }}
          </label>
          <input
            id="brand"
            type="text"
            v-model="input.brand"
            :placeholder="t('productPopup.insertBrand') || (input.brand as string)"
            required
          />
        </span>

        <span>
          <label for="model">
            {{ t('productPopup.model') }}
          </label>
          <input
            id="model"
            type="text"
            v-model="input.model"
            :placeholder="t('productPopup.insertModel') || (input.model as string)"
            required
          />
        </span>
      </div>

      <div>
        <label for="category_id">{{ t('productPopup.category') }}</label>
        <select
          id="category_id"
          v-model="input.category_id"
          :disabled="isLoadingCategories"
          required
        >
          <option v-if="errMsgCategories" :value="null">{{ errMsgCategories }}</option>
          <option v-else v-for="elem in categories" :key="elem.id" :value="elem.id">
            {{ elem.name }}
          </option>
        </select>
      </div>

      <div>
        <label for="image">
          {{ t('productPopup.image') }}
        </label>
        <input
          id="image"
          type="file"
          accept="image/*"
          ref="fileInput"
          @change="handleFileInput"
          :placeholder="t('productPopup.insertImage') || (input.image as string)"
        />
      </div>

      <div class="flex justify-end gap-2 mt-4">
        <ActionButton @click="closePopup" :msg="t('productPopup.cancel')" variant="red" />
        <ActionButton
          type="submit"
          :msg="props.action === Action.edit ? t('productPopup.edit') : t('productPopup.create')"
          variant="green"
        />
      </div>
    </form>
  </div>
</template>
