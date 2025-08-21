<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'

import { useSupabase } from '@/composables/useSupabase'

import type { Category } from '@/models/Category'

const { t } = useI18n()

const { isLoading, errMsg, elems: fetchedCategory, fetchCategoryById } = useSupabase()

const props = defineProps<{
  elem: Category
}>()

const parent = computed<Category>(() => {
  return fetchedCategory.value as Category
})

onMounted(async () => {
  const parentId = props.elem.parent_id

  if (parentId) {
    await fetchCategoryById(parentId)
  }
})
</script>

<template>
  <article
    class="info-container flex-col justify-start p-6 gap-4 text-wrap rounded-md hover:scale-105 hover:shadow-lg duration-100"
  >
    <div class="flex flex-col lg:flex-row items-center gap-6">
      <h2>{{ elem.name }}</h2>
      <p>{{ elem.description }}</p>
    </div>

    <p v-if="elem.parent_id && !isLoading && !errMsg">
      {{ t('categoryContainer.belongsTo') }}:
      {{ parent.name }}
    </p>
  </article>
</template>
