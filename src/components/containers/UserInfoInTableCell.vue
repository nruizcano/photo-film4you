<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useSupabase } from '@/composables/useSupabase'

import type { User } from '@/models/User'

const { elems: fetchedPfp, fetchUserPfp } = useSupabase()

const props = defineProps<{
  user: User
}>()

const pfp = computed<string>(() => fetchedPfp.value as string)

onMounted(async () => {
  await fetchUserPfp(props.user.id)
})
</script>

<template>
  <td class="inline-flex gap-2 items-center relative group">
    <img
      :src="pfp"
      class="size-8 rounded-full group-hover:opacity-0 transition-opacity duration-300"
    />
    <p class="group-hover:opacity-0 transition-opacity duration-300">
      {{ props.user?.full_name }}
    </p>
    <a
      :href="'mailto:' + (props.user?.email || '')"
      target="_blank"
      class="absolute opacity-0 group-hover:opacity-100 transition-opacity duration-300"
    >
      {{ props.user?.email }}
    </a>
  </td>
</template>
