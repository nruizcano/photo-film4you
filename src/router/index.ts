import { createRouter, createWebHistory } from 'vue-router'

import { useHistoryStore } from '@/stores/history'
import { useUserStore } from '@/stores/user'

import CatalogView from '@/views/CatalogView.vue'
import ProductDetailsView from '@/views/ProductDetailsView.vue'
import WishlistView from '@/views/WishlistView.vue'
import CartView from '@/views/CartView.vue'
import UserSignupView from '@/views/UserSignupView.vue'
import UserLoginView from '@/views/UserLoginView.vue'
import ForgotPasswordView from '@/views/ForgotPasswordView.vue'
import ResetPasswordView from '@/views/ResetPasswordView.vue'
import DashboardView from '@/views/DashboardView.vue'
import ProfileView from '@/views/ProfileView.vue'
import RentalsView from '@/views/RentalsView.vue'
import ReviewsView from '@/views/ReviewsView.vue'
import IncidentsView from '@/views/IncidentsView.vue'
import ManageCatalogElementView from '@/views/ManageCatalogElementView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      component: CatalogView,
    },
    {
      path: '/all-products',
      component: CatalogView,
    },
    {
      path: '/categories/:id',
      component: CatalogView,
    },
    {
      path: '/products/:id',
      component: ProductDetailsView,
    },
    {
      path: '/catalog-search/:name',
      name: 'catalog-search',
      component: CatalogView,
    },
    {
      path: '/wishlist',
      component: WishlistView,
    },
    {
      path: '/cart',
      component: CartView,
    },
    {
      path: '/signup',
      component: UserSignupView,
      meta: {
        requiresLoggedOut: true,
      },
    },
    {
      path: '/login',
      component: UserLoginView,
      meta: {
        requiresLoggedOut: true,
      },
    },
    {
      path: '/forgot-password',
      component: ForgotPasswordView,
    },
    {
      path: '/reset-password',
      component: ResetPasswordView,
    },
    {
      path: '/account',
      component: DashboardView,
      meta: {
        requiresLoggedIn: true,
      },
      children: [
        {
          path: 'profile',
          name: 'my-profile',
          component: ProfileView,
        },
        {
          path: 'rental-requests',
          name: 'my-rental-requests',
          component: RentalsView,
          children: [
            {
              path: ':id',
              name: 'get-my-rental-request',
              component: RentalsView,
            },
          ],
        },
        {
          path: 'incidents',
          name: 'my-incidents',
          component: IncidentsView,
          children: [
            {
              path: ':id',
              name: 'get-my-incident',
              component: IncidentsView,
            },
          ],
        },
        {
          path: 'reviews',
          name: 'my-reviews',
          component: ReviewsView,
          children: [
            {
              path: ':id',
              name: 'get-my-review',
              component: ReviewsView,
            },
          ],
        },
      ],
    },
    {
      path: '/administrator-dashboard',
      component: DashboardView,
      meta: { requiresAdmin: true },
      children: [
        {
          path: 'manage-catalog',
          name: 'manage-catalog',
          children: [
            {
              path: 'categories',
              name: 'categories',
              component: ManageCatalogElementView,
              children: [
                {
                  path: ':id',
                  name: 'manage-category',
                  component: ManageCatalogElementView,
                },
              ],
            },
            {
              path: 'products',
              name: 'products',
              component: ManageCatalogElementView,
            },
            {
              path: 'items',
              name: 'items',
              component: ManageCatalogElementView,
            },
          ],
        },
        {
          path: 'rental-requests',
          name: 'rental-requests',
          component: RentalsView,
          children: [
            {
              path: ':id',
              name: 'get-rental-request',
              component: RentalsView,
            },
          ],
        },
        {
          path: 'incidents',
          name: 'incidents',
          component: IncidentsView,
          children: [
            {
              path: ':id',
              name: 'get-incident',
              component: IncidentsView,
            },
          ],
        },
        {
          path: 'reviews',
          name: 'reviews',
          component: ReviewsView,
          children: [
            {
              path: ':id',
              name: 'get-review',
              component: ReviewsView,
            },
          ],
        },
      ],
    },
  ],
})

router.beforeEach(async (to, from) => {
  const historyStore = useHistoryStore()
  const userStore = useUserStore()

  historyStore.setPrevRoute(from)
  await userStore.setUser()

  if (to.meta.requiresAdmin && !userStore.isAdmin) {
    return { path: historyStore.getPrevRoute?.fullPath ?? '/' }
  }
  if (to.meta.requiresLoggedIn && !userStore.isLoggedIn) {
    return { path: '/login' }
  }
  if (to.meta.requiresLoggedOut && userStore.isLoggedIn) {
    return { path: historyStore.getPrevRoute?.fullPath ?? '/' }
  }
})

export default router
