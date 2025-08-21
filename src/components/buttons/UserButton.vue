<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'

import { useUserStore } from '@/stores/user'
import { useToggleExpand } from '@/composables/useToggleExpand'

import LogOutPopup from '@/components/popups/LogOutPopup.vue'
import loginIcon from '@/assets/icons/login.png'
import userIcon from '@/assets/icons/user.png'
import adminIcon from '@/assets/icons/admin.png'

const { t } = useI18n()
const router = useRouter()

const userStore = useUserStore()
const { expanded, toggleExpand } = useToggleExpand()

const isLoggedIn = computed(() => userStore.isLoggedIn)
const isAdmin = computed(() => userStore.isAdmin)

const handleClick = async () => {
  if (isLoggedIn.value) {
    toggleExpand('options')
  } else {
    router.push('/login')
  }
}

const handleNavigation = (route: string) => {
  router.push(route)
  toggleExpand('options')
}

const isLogOutPopupOpen = ref<boolean>(false)

const handleLogout = async () => {
  isLogOutPopupOpen.value = true
  toggleExpand('options')
}
</script>

<template>
  <div class="relative flex items-center justify-center cursor-pointer">
    <div @click="handleClick">
      <img
        :src="isLoggedIn ? (isAdmin ? adminIcon : userIcon) : loginIcon"
        :alt="isLoggedIn ? t('userButton.user') : t('userButton.logIn')"
        class="dark:invert opacity-55 hover:opacity-100 dark:opacity-70 dark:hover:opacity-100 duration-200 transition-transform"
      />
    </div>

    <LogOutPopup
      v-if="isLoggedIn"
      :isOpen="isLogOutPopupOpen"
      @close="isLogOutPopupOpen = false"
      class="popup-overlay"
    />

    <transition name="dropdown">
      <ul v-if="expanded.options" class="dropdown-options-container -right-6 top-11 items-end">
        <li @click="handleNavigation('/account')" class="cursor-pointer">
          <a>{{ t('userButton.myAccount') }}</a>
        </li>

        <li
          v-if="isAdmin"
          @click="handleNavigation('/administrator-dashboard')"
          class="cursor-pointer"
        >
          <a>{{ t('userButton.administratorDashboard') }}</a>
        </li>

        <li @click="handleLogout()" class="cursor-pointer">
          <a>{{ t('userButton.logOut') }}</a>
        </li>
      </ul>
    </transition>
  </div>
</template>
