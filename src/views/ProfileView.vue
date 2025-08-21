<script setup lang="ts">
import { computed, reactive, ref, onMounted, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useToast } from 'vue-toast-notification'

import { supabasePublic } from '@/api/supabaseClient'
import { useSupabase } from '@/composables/useSupabase'
import { useUserStore } from '@/stores/user'

import type { User } from '@/models/User'

import LoadingSpinner from '@/components/LoadingSpinner.vue'
import ActionButton from '@/components/buttons/ActionButton.vue'
import uploadIcon from '@/assets/icons/upload.png'

const { t } = useI18n()
const toast = useToast()

const userStore = useUserStore()

const { userServiceInstance, isLoading, errMsg, elems: fetchedUser, fetchThisUser } = useSupabase()
const { elems: fetchedPfp, fetchUserPfp } = useSupabase()

const user = computed<User>(() => fetchedUser.value as User)
const editUser = reactive<Partial<User>>({})

const pfp = computed<string>(() => fetchedPfp.value as string)

const hasEditedUser = computed(() => Object.keys(updatedFields.value).length > 0)
const hasChangedField = (field: keyof User) => {
  return editUser[field] !== undefined && editUser[field] !== user.value[field]
}
const changedFieldStyle = 'text-green-800 bg-green-100'

const updatedFields = computed<Partial<User>>(() => {
  if (!user.value) return {}

  return (Object.keys(editUser) as (keyof User)[]).reduce(
    (acc, key) => {
      if (user.value && editUser[key] !== undefined && editUser[key] !== user.value[key]) {
        acc[key] = editUser[key] as User[typeof key]
      }

      return acc
    },
    {} as Record<keyof User, User[keyof User]>,
  )
})

const handleUpdateSubmit = async () => {
  try {
    const { data, error } = await supabasePublic.auth.updateUser({
      data: {
        full_name: editUser?.full_name,
        phone_number: editUser?.phone_number,
      },
    })

    if (error) {
      toast.error(
        error.code === 'over_email_send_rate_limit'
          ? t('profileView.tooManyEmailChangeRequests')
          : t('profileView.editProfileError'),
      )
      console.error(error.message)
      return
    }

    if (!data) {
      toast.error(t('profileView.editProfileError'))
      return
    }

    await fetchThisUser()
    toast.success(t('profileView.editProfileSuccess'))
  } catch (error) {
    console.error('There was an error while editing user: ', error)
    toast.error(t('profileView.editProfileError'))
  }
}

const fileInput = ref<HTMLInputElement | null>(null)

const triggerFileInput = () => {
  fileInput.value?.click()
}

const handleFileInput = async (event: Event) => {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (!file) return

  await handlePfpChange(file)
}

const handlePfpChange = async (file: File) => {
  const userId = user.value.id
  if (!userId) return

  try {
    await userServiceInstance.uploadPfp(file, userId)
    await fetchUserPfp(userId)
  } catch (error) {
    console.error('There was an error while uploading pfp: ', error)
    toast.error(t('profileView.changePfpError'))
  }
}

const handlePasswordChange = async () => {
  try {
    await userServiceInstance.changePassword(user.value.email)
    toast.success(t('profileView.changePasswordSuccess'))
  } catch (error) {
    console.error('There was an error while resetting password: ', error)
    toast.error(t('profileView.changePasswordError'))
  }
}

onMounted(async () => {
  if (!userStore.isLoggedIn || !userStore.getUserId) return
  await fetchThisUser()
  await fetchUserPfp(user.value.id)
})

watch([user, pfp], ([newUser]) => {
  const { ...changes } = newUser
  Object.assign(editUser, changes)
})
</script>

<template>
  <main>
    <LoadingSpinner v-if="isLoading" />
    <p v-if="errMsg">{{ errMsg }}</p>

    <div v-else class="flex flex-col w-full items-center justify-center">
      <div class="flex flex-row items-center gap-10 mb-12">
        <div class="relative group">
          <img
            :src="pfp"
            @click="triggerFileInput()"
            class="size-36 rounded-full cursor-pointer opacity-100 group-hover:opacity-50 group-hover:shadow-lg transition-all duration-200"
          />
          <img
            :src="uploadIcon"
            :alt="t('profileView.changePfp')"
            class="absolute size-10 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-65 dark:group-hover:opacity-80 dark:invert transition-opacity duration-200"
          />
          <input
            type="file"
            accept="image/*"
            ref="fileInput"
            class="hidden"
            @change="handleFileInput"
          />
        </div>
        <h1 class="mb-0">{{ t('profileView.hello') }}, {{ user?.full_name }}!</h1>
      </div>

      <form @submit.prevent="handleUpdateSubmit()">
        <div>
          <label for="full_name">
            {{ t('profileView.fullName') }}
          </label>
          <input
            id="full_name"
            v-model="editUser.full_name"
            type="text"
            :placeholder="t('profileView.insertFullName')"
            required
            :class="{ [changedFieldStyle]: hasChangedField('full_name') }"
          />
        </div>

        <div>
          <label for="email">
            {{ t('profileView.email') }}
          </label>
          <input id="email" v-model="editUser.email" type="email" disabled class="text-gray-500" />
        </div>

        <div>
          <label for="phone_number">
            {{ t('profileView.phoneNumber') }}
          </label>
          <input
            id="phone_number"
            v-model="editUser.phone_number"
            type="tel"
            pattern="^(\+\d{1,2}\s?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}$"
            :placeholder="t('profileView.insertPhoneNumber')"
            :class="{ [changedFieldStyle]: hasChangedField('phone_number') }"
          />
        </div>

        <div class="mt-2 flex justify-between items-center">
          <ActionButton
            @click="handlePasswordChange"
            :msg="t('profileView.changePassword')"
            :variant="'blue'"
          />
          <ActionButton
            v-if="hasEditedUser"
            type="submit"
            :msg="t('profileView.editProfile')"
            :variant="'green'"
          />
        </div>
      </form>
    </div>
  </main>
</template>
