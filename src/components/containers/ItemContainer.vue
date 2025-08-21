<script setup lang="ts">
import { computed, onMounted } from 'vue'

import { useSupabase } from '@/composables/useSupabase'
import { useShowTypeStatus } from '@/composables/useShowTypeStatus'

import type { Item } from '@/models/Item'
import type { Product } from '@/models/Product'

import StatusIndicator from '@/components/StatusIndicator.vue'

const { isLoading, errMsg, elems: fetchedProduct, fetchProductById } = useSupabase()

const { showItemStatus } = useShowTypeStatus()

const props = defineProps<{
  elem: Item
}>()

const product = computed<Product>(() => {
  return fetchedProduct.value as Product
})

onMounted(async () => {
  const productId = props.elem.product_id

  if (productId) {
    await fetchProductById(productId)
  }
})
</script>

<template>
  <article
    class="info-container flex-col px-5 py-4 gap-2 text-wrap rounded-md hover:scale-105 hover:shadow-lg duration-100"
  >
    <h2>{{ elem.serial_number }}</h2>

    <div class="flex justify-between">
      <p v-if="!isLoading && !errMsg">{{ product.name }}</p>
      <StatusIndicator
        :msg="showItemStatus()[elem.status][0]"
        :variant="showItemStatus()[elem.status][1]"
      />
    </div>
  </article>
</template>
