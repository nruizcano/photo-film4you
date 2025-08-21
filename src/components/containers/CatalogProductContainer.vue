<script setup lang="ts">
import { useI18n } from 'vue-i18n'

import type { Product } from '@/models/Product'

import AddToWishlistButton from '@/components/buttons/AddToWishlistButton.vue'

const { t } = useI18n()

defineProps<{
  elem: Product
}>()
</script>

<template>
  <article class="group">
    <router-link :to="`/products/${elem.id}`">
      <img
        v-if="elem.image"
        :src="elem.image"
        alt="product image"
        class="w-full h-56 object-cover rounded-t-2xl group-hover:brightness-125 transition-all duration-300"
      />
    </router-link>

    <div class="info-container flex-col px-4 py-3 gap-2 items-center text-wrap rounded-b-2xl">
      <router-link :to="`/products/${elem.id}`">
        <h2>{{ elem.name }}</h2>
      </router-link>

      <span class="flex items-center w-full">
        <p class="flex w-full gap-2 items-center justify-center">
          {{ elem.daily_price }} €
          <small class="flex self-end"> / {{ t('catalogProductContainer.day') }}</small>
        </p>

        <AddToWishlistButton :elem="elem" class="flex size-5" />
      </span>
    </div>
  </article>
</template>
