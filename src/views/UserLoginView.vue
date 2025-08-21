<script setup lang="ts">
import { reactive } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { useToast } from 'vue-toast-notification'

import { supabasePublic } from '@/api/supabaseClient'
import { useUserStore } from '@/stores/user'
import { useHistoryStore } from '@/stores/history'

import type { User } from '@/models/User'

import ActionButton from '@/components/buttons/ActionButton.vue'

const { t } = useI18n()
const router = useRouter()
const toast = useToast()

const auth = useUserStore()
const history = useHistoryStore()

const userLogin = reactive<Partial<User>>({})

const handleSubmit = async () => {
  if (!userLogin.email || !userLogin.password) return

  try {
    const { data, error } = await supabasePublic.auth.signInWithPassword({
      email: userLogin.email,
      password: userLogin.password,
    })

    if (error) {
      const errorMessages: Record<string, string> = {
        email_not_confirmed: t('userLoginView.emailNotConfirmed'),
        invalid_credentials: t('userLoginView.invalidCredentials'),
      }

      toast.error(errorMessages[error.code as string] || t('userLoginView.logInError'))
      console.error(error.message)
      return
    }

    if (!data) {
      toast.error(t('userLoginView.logInError'))
      return
    }

    await auth.setUser()
    toast.success(`${t('userLoginView.hello')}, ${auth.getUserFullName}!`)

    await router.push(
      history.getPrevRoute?.fullPath === '/signup'
        ? '/'
        : history.getPrevRoute?.fullPath === '/forgot-password'
          ? '/'
          : (history.getPrevRoute?.fullPath ?? '/'),
    )
  } catch (error) {
    console.error('There was an error while logging in: ', error)
    toast.error(t('userLoginView.logInError'))
  }
}
</script>

<template>
  <main class="w-fill">
    <h1>{{ t('userLoginView.introduceData') }}</h1>

    <form @submit.prevent="handleSubmit">
      <div>
        <label for="email">
          {{ t('userLoginView.email') }}
        </label>
        <input
          id="email"
          v-model="userLogin.email"
          type="email"
          :placeholder="`${t('userLoginView.insertEmail')}`"
          required
        />
      </div>

      <div>
        <label for="password">
          {{ t('userLoginView.password') }}
        </label>
        <input
          id="password"
          v-model="userLogin.password"
          type="password"
          :placeholder="`${t('userLoginView.insertPassword')}`"
          autocomplete="new-password"
          required
        />
      </div>

      <div class="mt-2 flex justify-between items-center">
        <router-link to="/signup">
          {{ t('userLoginView.signUp') }}
        </router-link>
        <router-link to="/forgot-password" class="text-sm">{{
          t('userLoginView.forgotPassword')
        }}</router-link>
        <ActionButton
          type="submit"
          :msg="t('userLoginView.logIn')"
          :variant="'blue'"
          class="self-end"
        />
      </div>
    </form>
  </main>
</template>
