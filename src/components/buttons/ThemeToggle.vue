<script setup lang="ts">
import { computed, onMounted } from 'vue'

import { useToggleButtonAnimation } from '@/composables/useToggleButtonAnimation'
import { useThemeStore } from '@/stores/theme'

import moonIcon from '@/assets/icons/moon.png'
import sunIcon from '@/assets/icons/sun.png'

const themeStore = useThemeStore()
const { scaleClass, toggleButtonAnimation } = useToggleButtonAnimation()

const currentIcon = computed(() => (themeStore.isDarkMode ? moonIcon : sunIcon))

const toggleTheme = () => {
  toggleButtonAnimation()
  themeStore.toggleTheme()
}

onMounted(() => {
  document.documentElement.classList.toggle('dark', themeStore.isDarkMode)
})
</script>

<template>
  <img
    :src="currentIcon"
    alt="change theme"
    @click="toggleTheme"
    :class="[
      'cursor-pointer dark:invert opacity-55 hover:opacity-100 dark:opacity-70 dark:hover:opacity-100 duration-200 transition-transform',
      scaleClass,
    ]"
  />
</template>
