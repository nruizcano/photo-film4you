<script setup lang="ts">
import { computed, ref, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'

import { useSupabase } from '@/composables/useSupabase.ts'
import { useToggleExpand } from '@/composables/useToggleExpand'

import type { Category } from '@/models/Category'

const { t } = useI18n()

const { expanded, toggleExpand } = useToggleExpand()

const { errMsg: parentsErrMsg, elems: fetchedParents, fetchParentCategories } = useSupabase()
const { elems: fetchedChildren, fetchChildrenCategoriesByParentId } = useSupabase()

const parents = computed<Category[]>(() => fetchedParents.value as Category[])
const children = ref<Record<string, Category[]>>({})

onMounted(async () => {
  await fetchParentCategories()

  const fetchChildrenPromises = parents.value.map(async (parent) => {
    await fetchChildrenCategoriesByParentId(parent.id)
    const category = fetchedChildren.value as Category[]
    return category
  })

  const fetchChildrenResults = await Promise.all(fetchChildrenPromises)

  for (const [index, parent] of parents.value.entries()) {
    if (!children.value[parent.id]) {
      children.value[parent.id] = []
    }

    children.value[parent.id].push(...fetchChildrenResults[index])
  }
})
</script>

<template>
  <template v-if="parentsErrMsg">
    <p>{{ parentsErrMsg }}</p>
  </template>

  <template v-else>
    <ul class="flex flex-row flex-wrap gap-4 z-10">
      <li>
        <router-link to="/all-products" active-class="activeLink">
          {{ t('categoriesNavigationBar.all') }}
        </router-link>
      </li>
      <li
        v-for="parent in parents"
        :key="parent.id"
        class="relative"
        @mouseenter="
          !expanded[parent.id] && children[parent.id]?.length > 0 && toggleExpand(String(parent.id))
        "
        @mouseleave="expanded[parent.id] && toggleExpand(String(parent.id))"
      >
        <div class="flex items-center justify-between">
          <router-link :to="`/categories/${parent.id}`" active-class="activeLink">
            {{ parent.name }}
          </router-link>
        </div>

        <transition name="dropdown">
          <ul v-if="expanded[parent.id]" class="dropdown-options-container -left-3 top-11">
            <li v-for="child in children[parent.id] || []" :key="child.id">
              <router-link :to="`/categories/${child.id}`" active-class="activeLink">
                {{ child.name }}
              </router-link>
            </li>
          </ul>
        </transition>
      </li>
    </ul>
  </template>
</template>
