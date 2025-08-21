<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'

import type { Link } from '@/models/Link'

import DashboardMenu from '@/components/menus/DashboardMenu.vue'

const route = useRoute()

const menuLinksMap: Record<string, Link[]> = {
  '/account': [
    { to: '/account/profile', label: 'dashboardView.myProfile' },
    { to: '/account/rental-requests', label: 'dashboardView.rentalRequests' },
    { to: '/account/incidents', label: 'dashboardView.incidents' },
    { to: '/account/reviews', label: 'dashboardView.reviews' },
  ],
  '/administrator-dashboard': [
    {
      to: '/administrator-dashboard/manage-catalog',
      label: 'dashboardView.manageCatalog',
      children: [
        {
          to: '/administrator-dashboard/manage-catalog/categories',
          label: 'dashboardView.categories',
        },
        { to: '/administrator-dashboard/manage-catalog/products', label: 'dashboardView.products' },
        { to: '/administrator-dashboard/manage-catalog/items', label: 'dashboardView.items' },
      ],
    },
    { to: '/administrator-dashboard/rental-requests', label: 'dashboardView.rentalRequests' },
    { to: '/administrator-dashboard/incidents', label: 'dashboardView.incidents' },
    { to: '/administrator-dashboard/reviews', label: 'dashboardView.reviews' },
  ],
}

const links = computed(() => {
  return Object.entries(menuLinksMap).find(([path]) => route.path.startsWith(path))?.[1] || []
})
</script>

<template>
  <div class="flex flex-row">
    <DashboardMenu :title="'dashboardView.menu'" :links="links" class="min-w-64 max-w-64" />
    <router-view class="w-full" />
  </div>
</template>
