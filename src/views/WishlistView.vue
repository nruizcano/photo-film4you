<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { VueDraggable } from 'vue-draggable-plus'

import { useWishlistStore } from '@/stores/wishlist'

import type { Product } from '@/models/Product'

import CatalogProductContainer from '@/components/containers/CatalogProductContainer.vue'
import TrashBinButton from '@/components/buttons/TrashBinButton.vue'

const { t } = useI18n()

const wishlist = useWishlistStore()

const products = ref<Product[]>(wishlist.products)

const onDragEnd = () => {
  wishlist.products = [...products.value]
  wishlist.updateLocalStorage()
}
</script>

<template>
  <main>
    <h1>{{ t('wishlistView.wishlist') }}</h1>

    <button @click="wishlist.clearWishlist()" class="basic-button gap-2 pr-2 self-end mb-4">
      <TrashBinButton class="size-9 rounded-l-sm" />
      {{ t('wishlistView.clear') }}
    </button>

    <section class="w-full">
      <h2 v-if="products.length === 0" class="text-center">
        {{ t('wishlistView.emptyWishlist') }}
      </h2>

      <ul>
        <VueDraggable
          ref="el"
          v-model="products"
          :animation="300"
          class="list-group grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-12"
          @end="onDragEnd"
        >
          <li v-for="product in products" :key="product.id">
            <CatalogProductContainer :elem="product as Product" />
          </li>
        </VueDraggable>
      </ul>
    </section>
  </main>
</template>
