<script setup lang="ts">
import { computed, ref, shallowRef, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'

import { useSupabase } from '@/composables/useSupabase'
import { orderByAscending, orderByDescending } from '@/utils/orderBy'

import type { Category } from '@/models/Category'
import type { Product } from '@/models/Product'

import LoadingSpinner from '@/components/LoadingSpinner.vue'
import CatalogProductContainer from '@/components/containers/CatalogProductContainer.vue'
import HorizontalDivider from '@/components/HorizontalDivider.vue'
import ActionButton from '@/components/buttons/ActionButton.vue'
import TrashBinButton from '@/components/buttons/TrashBinButton.vue'
import searchIcon from '@/assets/icons/search.png'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()

const { elems: fetchedCategory, fetchCategoryById } = useSupabase()

const { elems: fetchedChildrenCategories, fetchChildrenCategoriesByParentId } = useSupabase()

const {
  isLoading,
  errMsg,
  elems: fetchedProducts,
  fetchAllProducts,
  fetchProductsByCategoryId,
  fetchProductsByName,
} = useSupabase()

const pageTitle = ref<string>('')

const products = computed<Product[]>(() => {
  return fetchedProducts.value as Product[]
})

const isHomePage = computed<boolean>(() => route.path === '/')

const allCategories = shallowRef<Category[]>([])
const allProducts = shallowRef<Product[]>([])

const cachedCategories: Record<string, Category> = {}
const cachedChildrenCategories: Record<string, Category[]> = {}
const cachedProducts: Record<string, Product[]> = {}

const setProducts = async () => {
  allCategories.value = []
  allProducts.value = []

  const productName = route.params.name as string
  const categoryId = route.params.id as string

  if (productName) {
    await fetchProductsByName(productName)
    allProducts.value = fetchedProducts.value as Product[]
    pageTitle.value = t('catalogView.searchResults')
    return
  }

  if (!categoryId) {
    if (!cachedCategories['all']) {
      await fetchAllProducts()
      cachedProducts['all'] = products.value
    }
    allProducts.value = cachedProducts['all']
    pageTitle.value = ''
    return
  }

  if (!cachedCategories[categoryId]) {
    await fetchCategoryById(categoryId)
    cachedCategories[categoryId] = fetchedCategory.value as Category
  }

  const currCategory = cachedCategories[categoryId]!
  allCategories.value.push(currCategory)
  pageTitle.value = currCategory.name

  if (!currCategory.parent_id) {
    if (!cachedChildrenCategories[categoryId]) {
      await fetchChildrenCategoriesByParentId(currCategory.id)
      const children = fetchedChildrenCategories.value as Category[]

      cachedChildrenCategories[categoryId] = children
    }
    allCategories.value = allCategories.value.concat(cachedChildrenCategories[categoryId] || [])
  }

  const productsPromises = allCategories.value.map(async (category) => {
    if (!cachedProducts[category.id]) {
      await fetchProductsByCategoryId(category.id)
      cachedProducts[category.id] = [...products.value]
    }
    return cachedProducts[category.id] || []
  })

  allProducts.value = (await Promise.all(productsPromises)).flat()
}

const name = ref<string | null>(null)

const handleSearch = async () => {
  if (!name.value || name.value === ' ') return
  router.push({
    name: 'catalog-search',
    params: { name: name.value },
  })
}

watch(
  () => route.params,
  () => {
    setProducts()
  },
  { immediate: true },
)
</script>

<template>
  <main class="flex flex-row items-center justify-center">
    <LoadingSpinner v-if="isLoading" />
    <p v-else-if="errMsg">{{ errMsg }}</p>

    <div v-else class="flex flex-col w-full">
      <h1 v-if="!isHomePage" class="flex justify-center">
        {{ pageTitle }}
      </h1>

      <div
        v-else
        class="flex flex-col items-center justify-center text-center px-8 md:px-20 lg:px-32 xl:px-48 2xl:px-72"
      >
        <h1>{{ t('catalogView.welcome') }}</h1>

        <div class="flex flex-col gap-8 max-w-4xl">
          <p>{{ t('catalogView.shortMessage') }}</p>
          <p>{{ t('catalogView.mainMessage') }}</p>
          <p>{{ t('catalogView.mission') }}</p>
        </div>

        <HorizontalDivider class="my-28" />
      </div>

      <div class="flex flex-col lg:flex-row items-center gap-4 mb-2">
        <div class="flex items-center">
          <input
            v-model="name"
            :placeholder="t('catalogView.searchProduct')"
            @keyup.enter="handleSearch()"
            class="rounded-r-none w-full sm:w-96 m-0"
          />
          <button @click="handleSearch()" class="p-1 rounded-l-none rounded-r-md">
            <img :src="searchIcon" alt="serach icon" class="size-[28px]" />
          </button>
        </div>

        <div class="flex items-center gap-2">
          <ActionButton
            :msg="t('catalogView.priceAscending')"
            variant="blue"
            @click="orderByAscending(allProducts, 'daily_price')"
          />
          <ActionButton
            :msg="t('catalogView.priceDescending')"
            variant="blue"
            @click="orderByDescending(allProducts, 'daily_price')"
          />
        </div>

        <button @click="setProducts()" class="basic-button gap-1 pr-2 rounded-md">
          <TrashBinButton class="size-9 rounded-l-md" />
          {{ t('catalogView.clearOrder') }}
        </button>
      </div>

      <section>
        <p v-if="allProducts.length === 0" class="text-center">
          {{ t('catalogView.emptySection') }}
        </p>

        <ul
          class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-12"
        >
          <li v-for="product in allProducts" :key="product.id">
            <CatalogProductContainer :elem="product as Product" />
          </li>
        </ul>
      </section>
    </div>
  </main>
</template>
