<script setup lang="ts">
import { onMounted } from 'vue'
import { useI18n } from 'vue-i18n'

import { useToggleExpand } from '@/composables/useToggleExpand'
import { useLanguageStore } from '@/stores/language'

import globeIcon from '@/assets/icons/globe.png'
import englishIcon from '@/assets/icons/english.png'
import spanishIcon from '@/assets/icons/spanish.png'
import germanIcon from '@/assets/icons/german.png'

const { locale } = useI18n()

const { expanded, toggleExpand } = useToggleExpand()

const languageStore = useLanguageStore()

const changeLanguage = () => {
  locale.value = languageStore.language
}

onMounted(() => {
  const savedLanguage = localStorage.getItem('language')

  if (savedLanguage) {
    languageStore.setLanguage(savedLanguage)
  }

  changeLanguage()
})
</script>

<template>
  <div class="relative flex items-center justify-center cursor-pointer">
    <div @click="toggleExpand('language')">
      <img
        :src="globeIcon"
        alt="change language"
        class="dark:invert opacity-55 hover:opacity-100 dark:opacity-70 dark:hover:opacity-100 transition-opacity duration-200"
      />
    </div>

    <transition name="dropdown">
      <ul v-if="expanded.language" class="dropdown-options-container -right-3 top-11 items-end">
        <li
          @click="
            () => {
              languageStore.setLanguage('en')
              toggleExpand('language')
              changeLanguage()
            }
          "
          class="cursor-pointer"
        >
          <span>English</span>
          <img :src="englishIcon" alt="🇬🇧" />
        </li>

        <li
          @click="
            () => {
              languageStore.setLanguage('es')
              toggleExpand('language')
              changeLanguage()
            }
          "
          class="cursor-pointer"
        >
          <span>Español</span>
          <img :src="spanishIcon" alt="🇪🇸" />
        </li>

        <li
          @click="
            () => {
              languageStore.setLanguage('de')
              toggleExpand('language')
              changeLanguage()
            }
          "
          class="cursor-pointer"
        >
          <span>Deutsch</span>
          <img :src="germanIcon" alt="🇩🇪" />
        </li>
      </ul>
    </transition>
  </div>
</template>

<style scoped>
li {
  display: inline-flex;
  gap: 0.5rem;
}
img {
  width: 1.5rem;
  height: 1.5rem;
}
</style>
