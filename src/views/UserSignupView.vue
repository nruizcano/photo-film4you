<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { useToast } from 'vue-toast-notification'

import { supabasePublic } from '@/api/supabaseClient'
import { isPasswordValid, passwordsMatch } from '@/utils/password'

import type { User } from '@/models/User'

import ActionButton from '@/components/buttons/ActionButton.vue'

const { t } = useI18n()
const router = useRouter()
const toast = useToast()

const confirmPassword = ref<string>()
const newUser = reactive<Partial<User>>({})

const handleSubmit = async () => {
  if (
    !newUser.email ||
    !newUser.password ||
    !confirmPassword.value ||
    !passwordsMatch(newUser.password, confirmPassword.value)
  )
    return

  try {
    const { error } = await supabasePublic.auth.signUp({
      email: newUser.email,
      password: newUser.password,
      options: {
        data: {
          full_name: newUser.full_name,
          phone_number: newUser.phone_number,
          isAdmin: false,
        },
      },
    })

    if (error) throw new Error(error.message)

    toast.success(t('userSignupView.confirmEmail'))
    await router.push('/login')
  } catch (error) {
    console.error('There was an error while signing up: ', error)
    toast.error(t('userSignupView.signUpError'))
  }
}
</script>

<template>
  <main class="w-fill">
    <h1>{{ t('userSignupView.introduceData') }}</h1>

    <form @submit.prevent="handleSubmit">
      <div>
        <label for="full_name">
          {{ t('userSignupView.fullName') }}
        </label>
        <input
          id="full_name"
          v-model="newUser.full_name"
          type="text"
          :placeholder="t('userSignupView.insertFullName')"
          required
        />
      </div>

      <div>
        <label for="email">
          {{ t('userSignupView.email') }}
        </label>
        <input
          id="email"
          v-model="newUser.email"
          type="email"
          :placeholder="t('userSignupView.insertEmail')"
          required
        />
      </div>

      <div>
        <label for="password" class="inline-flex gap-6">
          {{ t('userSignupView.password') }}
          <span v-if="newUser.password">
            <p v-if="isPasswordValid(newUser.password)" class="text-green-500">
              {{ t('userSignupView.validPassword') }}
            </p>
            <p v-else class="text-red-500">
              {{ t('userSignupView.invalidPassword') }}
            </p>
          </span>
        </label>
        <input id="password" v-model="newUser.password" type="password" required />
      </div>

      <div>
        <label for="confirmPassword" class="inline-flex gap-6">
          {{ t('userSignupView.confirmPassword') }}
          <span v-if="confirmPassword && newUser.password">
            <p v-if="passwordsMatch(newUser.password, confirmPassword)" class="text-green-500">
              {{ t('userSignupView.passwordsMatch') }}
            </p>
            <p v-else class="text-red-500">
              {{ t('userSignupView.passwordsDontMatch') }}
            </p>
          </span>
        </label>
        <input id="confirmPassword" v-model="confirmPassword" type="password" required />
      </div>

      <div>
        <label for="phone_number">
          {{ t('userSignupView.phoneNumber') }}
        </label>
        <input
          id="phone_number"
          v-model="newUser.phone_number"
          type="tel"
          :placeholder="t('userSignupView.insertPhoneNumber')"
          :pattern="'^\\+?\\d[\\d\\s]*$'"
        />
      </div>

      <div class="mt-2 flex justify-between items-center">
        <router-link to="/login">
          {{ t('userSignupView.logIn') }}
        </router-link>
        <ActionButton
          type="submit"
          :msg="t('userSignupView.signUp')"
          :variant="'blue'"
          class="self-end"
        />
      </div>
    </form>
  </main>
</template>
