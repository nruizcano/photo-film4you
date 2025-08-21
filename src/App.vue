<script setup lang="ts">
import { RouterView } from 'vue-router'
import AppHeader from './components/AppHeader.vue'
</script>

<template>
  <AppHeader class="z-40 top-0 sticky" />
  <RouterView />
</template>
