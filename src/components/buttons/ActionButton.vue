<script setup lang="ts">
defineProps<{
  msg: string
  variant: 'green' | 'blue' | 'yellow' | 'red'
}>()

const green =
  'bg-emerald-400 hover:bg-emerald-300 focus:ring-emerald-400 dark:bg-emerald-500 dark:hover:bg-emerald-300 dark:focus:ring-emerald-500'
const blue =
  'bg-blue-950 hover:bg-blue-800 focus:ring-blue-950 dark:bg-blue-900 dark:hover:bg-blue-700 dark:focus:ring-blue-900'
const yellow =
  'bg-yellow-500 hover:bg-yellow-400 focus:ring-yellow-500 dark:bg-yellow-600 dark:hover:bg-yellow-500 dark:focus:ring-yellow-600'
const red =
  'bg-red-700 hover:bg-red-600 focus:ring-red-700 dark:bg-red-800 dark:hover:bg-red-600 dark:focus:ring-red-800'
</script>

<template>
  <button
    :class="[
      'px-4 py-2 focus:ring-1 focus:ring-offset-1 focus:ring-offset-white dark:focus:ring-2 dark:focus:ring-offset-1 dark:focus:ring-offset-white]',
      variant === 'green'
        ? green
        : variant === 'blue'
          ? blue
          : variant === 'yellow'
            ? yellow
            : variant === 'red'
              ? red
              : '',
    ]"
  >
    {{ msg }}
  </button>
</template>

<style scoped>
button {
  font-size: 0.875rem;
  font-weight: 500;
  border-radius: 0.375rem;
  color: white;
}
button:hover {
  box-shadow: none;
}
</style>
