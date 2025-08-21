<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { useToast } from 'vue-toast-notification'

import { supabasePublic } from '@/api/supabaseClient'
import { isPasswordValid, passwordsMatch } from '@/utils/password'

import ActionButton from '@/components/buttons/ActionButton.vue'

const { t } = useI18n()
const router = useRouter()
const toast = useToast()

const newPassword = ref<string>()
const confirmPassword = ref<string>()

const handleSubmit = async () => {
  if (
    !newPassword.value ||
    !confirmPassword.value ||
    !passwordsMatch(newPassword.value, confirmPassword.value)
  )
    return

  try {
    const { error } = await supabasePublic.auth.updateUser({
      password: newPassword.value,
    })

    if (error) throw new Error(error.message)

    toast.success(t('resetPasswordView.resetSuccess'))
    await router.push('/login')
  } catch (error) {
    console.error('There was an error while changing password: ', error)
    toast.error(t('resetPasswordView.resetError'))
  }
}
</script>

<template>
  <main class="w-fill">
    <h1>{{ t('resetPasswordView.resetPassword') }}</h1>

    <form @submit.prevent="handleSubmit">
      <div>
        <label for="password" class="inline-flex gap-6">
          {{ t('resetPasswordView.newPassword') }}
          <span v-if="newPassword">
            <p v-if="isPasswordValid(newPassword)" class="text-green-500">
              {{ t('resetPasswordView.validPassword') }}
            </p>
            <p v-else class="text-red-500">
              {{ t('resetPasswordView.invalidPassword') }}
            </p>
          </span>
        </label>
        <input id="password" v-model="newPassword" type="password" required />
      </div>

      <div>
        <label for="confirmPassword" class="inline-flex gap-6">
          {{ t('resetPasswordView.confirmPassword') }}
          <span v-if="confirmPassword">
            <p v-if="confirmPassword == newPassword" class="text-green-500">
              {{ t('resetPasswordView.passwordsMatch') }}
            </p>
            <p v-else class="text-red-500">
              {{ t('resetPasswordView.passwordsDontMatch') }}
            </p>
          </span>
        </label>
        <input id="confirmPassword" v-model="confirmPassword" type="password" required />
      </div>

      <ActionButton
        type="submit"
        :msg="t('resetPasswordView.reset')"
        :variant="'blue'"
        class="mt-2 self-end"
      />
    </form>
  </main>
</template>
