<script setup lang="ts">
import cartIcon from '@/assets/icons/cart.png'
</script>

<template>
  <router-link to="/cart">
    <img
      :src="cartIcon"
      alt="cart"
      class="dark:invert opacity-55 hover:opacity-100 dark:opacity-70 dark:hover:opacity-100 transition-opacity duration-200"
    />
  </router-link>
</template>
