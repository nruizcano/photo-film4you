<script setup lang="ts">
import { computed, reactive, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { useToast } from 'vue-toast-notification'

import { useSupabase } from '@/composables/useSupabase'
import { useShowTypeStatus } from '@/composables/useShowTypeStatus'

import type { Product } from '@/models/Product'
import { type Item, ItemStatus } from '@/models/Item'
import { Popup, type Action } from '@/models/Popup'

import ActionButton from '@/components/buttons/ActionButton.vue'

const { t } = useI18n()
const toast = useToast()

const {
  itemServiceInstance,
  isLoading: isLoadingProducts,
  errMsg: errMsgProducts,
  elems: fetchedProducts,
  fetchAllProducts,
} = useSupabase()

const { showItemStatus } = useShowTypeStatus()

const props = defineProps<{ isOpen: boolean; action: Action; elem?: Item }>()
const emit = defineEmits(['close', 'done'])

const products = computed<Product[]>(() => {
  return fetchedProducts.value as Product[]
})

const input: Partial<Item> = reactive(props.elem ? { ...props.elem } : {})

const handleSubmit = async () => {
  const popup = new Popup(
    props.isOpen,
    props.action,
    input,
    itemServiceInstance,
    'serial_number',
    t,
    toast,
    {
      createSuccess: 'itemPopup.createSuccess',
      editSuccess: 'itemPopup.editSuccess',
      elemAlreadyExists: 'itemPopup.elemAlreadyExists',
    },
    emit,
  )
  popup.handleSubmit()
}

const closePopup = () => {
  emit('close')
}

onMounted(async () => {
  await fetchAllProducts()
})
</script>

<template>
  <div v-if="isOpen" class="popup-content">
    <form @submit.prevent="handleSubmit">
      <h1>{{ props.elem ? t('itemPopup.editItem') : t('itemPopup.newItem') }}</h1>

      <div>
        <label for="serial_number">
          {{ t('itemPopup.serialNumber') }}
        </label>
        <input
          id="serial_number"
          type="text"
          v-model="input.serial_number"
          :placeholder="t('itemPopup.insertSerialNumber') || (input.serial_number as string)"
          required
        />
      </div>

      <div>
        <label for="product_id">{{ t('itemPopup.product') }}</label>
        <select id="product_id" v-model="input.product_id" :disabled="isLoadingProducts" required>
          <option v-if="errMsgProducts" :value="null">{{ errMsgProducts }}</option>
          <option v-else v-for="elem in products" :key="elem.id" :value="elem.id">
            {{ elem.name }}
          </option>
        </select>
      </div>

      <div>
        <label for="status">{{ t('itemPopup.status') }}</label>
        <select id="status" v-model="input.status" required>
          <option v-for="[key, value] in Object.entries(ItemStatus)" :key="key" :value="value">
            {{ showItemStatus()[value][0] }}
          </option>
        </select>
      </div>

      <div class="flex justify-end gap-2 mt-4">
        <ActionButton @click="closePopup" :msg="t('itemPopup.cancel')" variant="red" />
        <ActionButton
          type="submit"
          :msg="props.elem ? t('itemPopup.edit') : t('itemPopup.create')"
          variant="green"
        />
      </div>
    </form>
  </div>
</template>
