<script setup lang="ts">
import { useI18n } from 'vue-i18n'

import trashbinIcon from '@/assets/icons/trashbin.png'

const { t } = useI18n()
</script>

<template>
  <span
    class="group inline-flex items-center justify-center p-2 bg-red-300 hover:bg-red-500 dark:bg-red-400 dark:hover:bg-red-500 shadow-sm outline-none cursor-pointer duration-100"
  >
    <img
      :src="trashbinIcon"
      :alt="t('trashBinButton.remove')"
      class="opacity-80 dark:opacity-100 group-hover:invert group-hover:opacity-100 duration-100"
    />
  </span>
</template>
