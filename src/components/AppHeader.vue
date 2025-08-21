<script setup lang="ts">
import GoToWishlistButton from '@/components/buttons/GoToWishlistButton.vue'
import GoToCartButton from '@/components/buttons/GoToCartButton.vue'
import UserButton from '@/components/buttons/UserButton.vue'
import ThemeToggle from '@/components/buttons/ThemeToggle.vue'
import LanguageChange from '@/components/buttons/LanguageChange.vue'
import CategoriesNavigationBar from '@/components/menus/CategoriesNavigationBar.vue'
</script>

<template>
  <header
    class="flex flex-col md:grid lg:grid-cols-3 items-center py-4 px-6 bg-gradient-to-t from-slate-400 to-slate-300 dark:from-slate-950 dark:to-slate-900"
  >
    <router-link
      to="/"
      class="inline-flex items-center gap-4 text-2xl font-bold text-[--accent-light] dark:text-[--accent-dark]"
    >
      <img src="/favicon.ico" alt="App logo" class="h-8 w-auto" />
      Photo&Film4You
    </router-link>

    <nav class="flex justify-center gap-4">
      <CategoriesNavigationBar />
    </nav>

    <div class="inline-flex justify-end gap-4">
      <GoToWishlistButton class="size-6" />
      <GoToCartButton class="size-6" />
      <UserButton class="size-6" />
      <ThemeToggle class="size-6" />
      <LanguageChange class="size-6" />
    </div>
  </header>
</template>
