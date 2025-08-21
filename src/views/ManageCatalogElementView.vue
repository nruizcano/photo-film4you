<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'

import { useSupabase } from '@/composables/useSupabase'
import { orderByAscending } from '@/utils/orderBy'

import type { Category } from '@/models/Category'
import type { Product } from '@/models/Product'
import type { Item } from '@/models/Item'
import { Action } from '@/models/Popup'

import LoadingSpinner from '@/components/LoadingSpinner.vue'
import TrashBinButton from '@/components/buttons/TrashBinButton.vue'
import ActionButton from '@/components/buttons/ActionButton.vue'
import CategoryContainer from '@/components/containers/CategoryContainer.vue'
import ProductContainer from '@/components/containers/ProductContainer.vue'
import ItemContainer from '@/components/containers/ItemContainer.vue'
import CategoryPopup from '@/components/popups/CategoryPopup.vue'
import ProductPopup from '@/components/popups/ProductPopup.vue'
import ItemPopup from '@/components/popups/ItemPopup.vue'
import DeletePopup from '@/components/popups/DeletePopup.vue'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()

const {
  categoryServiceInstance,
  productServiceInstance,
  itemServiceInstance,
  isLoading,
  errMsg,
  elems,
  fetchAllCategories,
  fetchAllProducts,
  fetchAllItems,
  fetchChildrenCategoriesByParentId,
} = useSupabase()
const { elems: fetchedCurrElem, fetchCategoryById } = useSupabase()

const categories = computed<Category[]>(() => {
  return elems.value as Category[]
})

const products = computed<Product[]>(() => {
  return elems.value as Product[]
})

const items = computed<Item[]>(() => {
  return elems.value as Item[]
})

const pageTitle = ref<string>()

const base_url = '/administrator-dashboard/manage-catalog/'
const isCategory = computed(() => route.path.startsWith(`${base_url}categories`))
const isProduct = computed(() => route.path.startsWith(`${base_url}products`))
const isItem = computed(() => route.path.startsWith(`${base_url}items`))
const hasId = computed(() => (route.params.id ? true : false))

const fetchingActionsMap = {
  category: async (id: string) => {
    if (id) {
      await fetchCategoryById(id)
      pageTitle.value = (fetchedCurrElem.value as Category).name
      await fetchChildrenCategoriesByParentId(id)
    } else {
      pageTitle.value = t('manageCatalogElementView.categories')
      await fetchAllCategories()
    }
    orderByAscending(categories.value, 'name')
  },
  product: async () => {
    pageTitle.value = t('manageCatalogElementView.products')
    await fetchAllProducts()
    orderByAscending(categories.value, 'name')
  },
  item: async () => {
    pageTitle.value = t('manageCatalogElementView.items')
    await fetchAllItems()
    orderByAscending(items.value, 'serial_number')
  },
}

const selected = ref<Category | Product | Item | null>(null)

const GenericServiceInstance = computed(
  () =>
    ({
      category: categoryServiceInstance,
      product: productServiceInstance,
      item: itemServiceInstance,
    })[isCategory.value ? 'category' : isProduct.value ? 'product' : 'item'],
)

const isEditing = ref(false)
const isDeleting = ref(false)
const isPopupOpen = ref(false)
const changesMade = ref(false)

const togglePopup = () => {
  isPopupOpen.value = !isPopupOpen.value
  isEditing.value = false
  isDeleting.value = false
}

const currButtonAction = ref<Action>()

const actionsButtonsMap = {
  [Action.create]: () => {
    selected.value = null
    togglePopup()
  },
  [Action.edit]: () => {
    isEditing.value = !isEditing.value
    isDeleting.value = false
  },
  [Action.delete]: () => {
    isDeleting.value = !isDeleting.value
    isEditing.value = false
  },
}

const handleActionButtons = (action: Action) => {
  currButtonAction.value = action
  actionsButtonsMap[action]?.()
}

const handleElemClick = (elem: Category | Product | Item) => {
  if (currButtonAction.value) {
    selected.value = elem
    togglePopup()
    return
  }

  router.push(
    isCategory.value
      ? `/administrator-dashboard/manage-catalog/categories/${elem.id}`
      : isProduct.value
        ? `/products/${elem.id}`
        : '',
  )
}

const clearStatus = () => {
  isPopupOpen.value = false
  currButtonAction.value = undefined
  selected.value = null
}

watch(
  [() => route.path, changesMade],
  async ([, done]) => {
    const id = route.params.id as string
    await (isCategory.value
      ? fetchingActionsMap.category(id)
      : isProduct.value
        ? fetchingActionsMap.product()
        : fetchingActionsMap.item())
    if (done) changesMade.value = false
  },
  { immediate: true },
)
</script>

<template>
  <main class="flex w-full">
    <h1 v-if="pageTitle">{{ pageTitle }}</h1>

    <div class="flex items-center self-end gap-4 mb-4">
      <ActionButton
        :msg="t('manageCatalogElementView.edit')"
        :variant="'blue'"
        @click="handleActionButtons(Action.edit)"
      />
      <ActionButton
        :msg="t('manageCatalogElementView.addNew')"
        :variant="'green'"
        @click="handleActionButtons(Action.create)"
      />
      <TrashBinButton @click="handleActionButtons(Action.delete)" class="size-9 rounded-md" />
    </div>

    <div v-if="isPopupOpen && currButtonAction" class="popup-overlay">
      <DeletePopup
        v-if="currButtonAction === 'delete' && selected"
        :isOpen="isPopupOpen"
        :action="currButtonAction"
        :GenericServiceInstance="GenericServiceInstance"
        :elem="selected"
        @close="clearStatus"
        @done="changesMade = true"
      />
      <CategoryPopup
        v-else-if="isCategory"
        :isOpen="isPopupOpen"
        :action="currButtonAction"
        :elem="selected as Category"
        @close="clearStatus"
        @done="changesMade = true"
      />
      <ProductPopup
        v-else-if="isProduct"
        :isOpen="isPopupOpen"
        :action="currButtonAction"
        :elem="selected as Product"
        @close="clearStatus"
        @done="changesMade = true"
      />
      <ItemPopup
        v-else-if="isItem"
        :isOpen="isPopupOpen"
        :action="currButtonAction"
        :elem="selected as Item"
        @close="clearStatus"
        @done="changesMade = true"
      />
    </div>

    <section
      :class="[
        'catalog-elements-section w-full',
        isEditing ? 'editing-section' : '',
        isDeleting ? 'deleting-section' : '',
      ]"
    >
      <template v-if="isLoading">
        <LoadingSpinner />
      </template>

      <template v-else-if="errMsg">
        <p>{{ errMsg }}</p>
      </template>

      <template v-else>
        <ul class="flex flex-col flex-wrap gap-8">
          <template v-if="isCategory">
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
              <p v-if="categories.length === 0">
                {{ t('manageCatalogElementView.noCategories') }}
              </p>
              <li
                v-else
                v-for="elem in categories"
                :key="elem.id"
                @click="handleElemClick(elem)"
                class="cursor-pointer"
              >
                <CategoryContainer :elem="elem" class="h-full" />
              </li>
            </div>
          </template>

          <template v-else-if="isProduct">
            <template v-if="hasId">
              <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 items-stretch">
                <p v-if="items.length === 0">
                  {{ t('manageCatalogElementView.noItems') }}
                </p>
                <li
                  v-else
                  v-for="elem in items"
                  :key="elem.id"
                  @click="handleElemClick(elem)"
                  class="cursor-pointer"
                >
                  <ItemContainer :elem="elem" class="h-full" />
                </li>
              </div>
            </template>
            <template v-else>
              <div class="grid grid-cols-1 gap-8">
                <p v-if="products.length === 0">
                  {{ t('manageCatalogElementView.noProducts') }}
                </p>
                <li
                  v-else
                  v-for="elem in products"
                  :key="elem.id"
                  @click="handleElemClick(elem)"
                  class="cursor-pointer"
                >
                  <ProductContainer :elem="elem" />
                </li>
              </div>
            </template>
          </template>

          <template v-else-if="isItem">
            <div class="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-8 items-stretch">
              <p v-if="items.length === 0">
                {{ t('manageCatalogElementView.noItems') }}
              </p>
              <li
                v-else
                v-for="elem in items"
                :key="elem.id"
                @click="handleElemClick(elem)"
                class="cursor-pointer"
              >
                <ItemContainer :elem="elem" class="h-full" />
              </li>
            </div>
          </template>
        </ul>
      </template>
    </section>
  </main>
</template>
