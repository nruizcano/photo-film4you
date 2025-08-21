<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'

import { useSupabase } from '@/composables/useSupabase'

import type { Product } from '@/models/Product'
import type { Category } from '@/models/Category'

const { t } = useI18n()

const { isLoading, errMsg, elems: fetchedCategory, fetchCategoryById } = useSupabase()

const props = defineProps<{
  elem: Product
}>()

const category = computed<Category>(() => {
  return fetchedCategory.value as Category
})

onMounted(async () => {
  const categoryId = props.elem.category_id

  if (categoryId) {
    await fetchCategoryById(categoryId)
  }
})
</script>

<template>
  <article
    class="info-container flex-col xl:flex-row items-stretch rounded-xl hover:shadow-lg hover:translate-x-2 hover:-translate-y-2 transition-all duration-100"
  >
    <img
      v-if="elem.image"
      :src="elem.image"
      alt="product image"
      class="xl:w-64 xl:h-auto object-cover rounded-l-xl"
    />

    <div class="flex-col w-full justify-start px-6 py-4 gap-4 text-wrap">
      <div class="flex items-center justify-between mb-2">
        <h2>{{ elem.name }}</h2>
        <span v-if="!isLoading && !errMsg" class="font-semibold">
          {{ t('productContainer.category') }}:
          {{ category.name }}
        </span>
      </div>

      <div class="flex flex-col xl:flex-row gap-12">
        <span class="min-w-40 w-fit">
          <p>{{ t('productContainer.brand') }}: {{ elem.brand }}</p>
          <p>{{ t('productContainer.model') }}: {{ elem.model }}</p>
          <p>
            {{ t('productContainer.price') }}: {{ elem.daily_price }} €
            <small class="self-end"> / {{ t('productContainer.day') }}</small>
          </p>
        </span>

        <p>{{ elem.description }}</p>
      </div>
    </div>
  </article>
</template>
