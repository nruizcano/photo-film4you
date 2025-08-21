<script setup lang="ts">
import { useWishlistStore } from '@/stores/wishlist'

import type { Product } from '@/models/Product'

import heartIcon from '@/assets/icons/heart.png'
import heartedIcon from '@/assets/icons/hearted.png'

const wishlist = useWishlistStore()

defineProps<{
  elem: Product
}>()
</script>

<template>
  <img
    :src="wishlist.isInWishlist(elem) ? heartedIcon : heartIcon"
    :alt="wishlist.isInWishlist(elem) ? 'heart' : 'hearted'"
    @click="
      wishlist.isInWishlist(elem)
        ? wishlist.removeProductFromWishlist(elem)
        : wishlist.addProductToWishlist(elem)
    "
    class="opacity-80 dark:invert dark:opacity-90 cursor-pointer"
  />
</template>
