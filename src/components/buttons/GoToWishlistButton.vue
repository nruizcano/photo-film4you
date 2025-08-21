<script setup lang="ts">
import heartIcon from '@/assets/icons/wishlist.png'
</script>

<template>
  <router-link to="/wishlist">
    <img
      :src="heartIcon"
      alt="wishlist"
      class="dark:invert opacity-55 hover:opacity-100 dark:opacity-70 dark:hover:opacity-100 transition-opacity duration-200"
    />
  </router-link>
</template>
