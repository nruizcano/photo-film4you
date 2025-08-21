<script setup lang="ts">
import { type PropType } from 'vue'
import { useI18n } from 'vue-i18n'

import { useToggleExpand } from '@/composables/useToggleExpand'

import type { Link } from '@/models/Link'

import dropdownClosedIcon from '@/assets/icons/dropdownClosed.svg'
import dropdownOpenedIcon from '@/assets/icons/dropdownOpened.svg'

const { t } = useI18n()
const { expanded, toggleExpand } = useToggleExpand()

defineProps({
  title: {
    type: String,
    required: true,
  },
  links: {
    type: Array as PropType<Link[]>,
    required: true,
  },
})
</script>

<template>
  <nav>
    <h1 class="flex py-3 m-0 justify-center bg-gray-400 dark:bg-slate-900">
      {{ t(title) }}
    </h1>

    <ul
      class="flex flex-col gap-6 p-5 bg-gradient-to-b from-gray-300 to-gray-400 dark:bg-gradient-to-b dark:from-slate-800 dark:to-slate-900"
    >
      <li v-for="link in links" :key="link.to">
        <div
          v-if="link.children"
          class="flex items-center justify-between cursor-pointer"
          @click="toggleExpand(link.label)"
        >
          <a class="text-lg">{{ t(link.label) }}</a>
          <img
            :src="expanded[link.label] ? dropdownOpenedIcon : dropdownClosedIcon"
            class="size-3 inline-block opacity-50 dark:invert dark:opacity-70"
            alt="toggle"
          />
        </div>

        <router-link v-else :to="link.to" active-class="activeLink" class="text-lg">
          {{ t(link.label) }}
        </router-link>

        <transition name="dropdown">
          <ul
            v-if="expanded[link.label]"
            class="flex flex-col pt-3 gap-4 ml-2 border-l-2 border-gray-400"
          >
            <li v-for="child in link.children" :key="child.to" class="ml-3">
              <router-link :to="child.to" active-class="activeLink">
                {{ t(child.label) }}
              </router-link>
            </li>
          </ul>
        </transition>
      </li>
    </ul>
  </nav>
</template>
