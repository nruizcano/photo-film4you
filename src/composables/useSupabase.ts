import { ref } from 'vue'
import { GenericService } from '@/api/services/GenericService'
import { CategoryService } from '@/api/services/CategoryService'
import { ProductService } from '@/api/services/ProductService'
import { ItemService } from '@/api/services/ItemService'
import { RentalService } from '@/api/services/RentalService'
import { ReviewService } from '@/api/services/ReviewService'
import { UserService } from '@/api/services/UserService'
import { IncidentService } from '@/api/services/IncidentService'
import type { Category } from '@/models/Category'
import type { Product } from '@/models/Product'
import type { Item } from '@/models/Item'
import type { Rental } from '@/models/Rental'
import type { Review } from '@/models/Review'
import type { Incident } from '@/models/Incident'
import type { User } from '@/models/User'

export const useSupabase = () => {
  // Services
  const categoryService = new GenericService('categories')
  const productService = new GenericService('products')
  const itemService = new GenericService('items')
  const rentalService = new GenericService('rentals')
  const reviewService = new GenericService('reviews')
  const incidentService = new GenericService('incidents')

  // Services instances
  const categoryServiceInstance = CategoryService.instance
  const productServiceInstance = ProductService.instance
  const itemServiceInstance = ItemService.instance
  const rentalServiceInstance = RentalService.instance
  const reviewServiceInstance = ReviewService.instance
  const incidentServiceInstance = IncidentService.instance
  const userServiceInstance = UserService.instance

  type Types =
    | Category[]
    | Category
    | Product[]
    | Product
    | Item[]
    | Item
    | Rental[]
    | Rental
    | Review
    | Review[]
    | Incident
    | Incident[]
    | User
    | User[]
    | unknown

  // Returns
  const isLoading = ref<boolean>(true)
  const errMsg = ref<string>()
  const elems = ref<Types>([])

  const fetchData = async (serviceMethod: () => Promise<Types>, errMsgPrefix: string) => {
    try {
      isLoading.value = true
      elems.value = await serviceMethod()
    } catch (error: unknown) {
      if (error instanceof Error) {
        errMsg.value = `${errMsgPrefix}: ${error.message}`
      } else {
        errMsg.value = `${errMsgPrefix}: An unknown error occurred`
      }
      console.error(error)
    } finally {
      isLoading.value = false
    }
  }

  // All
  const fetchAllCategories = async () => {
    await fetchData(() => categoryService.getAll(), 'Error fetching categories')
  }

  const fetchAllProducts = async () => {
    await fetchData(() => productService.getAll(), 'Error fetching products')
  }

  const fetchAllItems = async () => {
    await fetchData(() => itemService.getAll(), 'Error fetching items')
  }

  const fetchAllRentals = async () => {
    await fetchData(() => rentalService.getAll(), 'Error fetching rentals')
  }

  const fetchAllReviews = async () => {
    await fetchData(() => reviewService.getAll(), 'Error fetching reviews')
  }

  const fetchAllIncidents = async () => {
    await fetchData(() => incidentServiceInstance.getAll(), 'Error fetching incidents')
  }

  // By id
  const fetchCategoryById = async (id: string) => {
    await fetchData(() => categoryService.getById(id), 'Error fetching category by id')
  }

  const fetchProductById = async (id: string) => {
    await fetchData(() => productService.getById(id), 'Error fetching product by id')
  }

  const fetchItemById = async (id: string) => {
    await fetchData(() => itemService.getById(id), 'Error fetching item by id')
  }

  const fetchRentalById = async (id: string) => {
    await fetchData(() => rentalService.getById(id), 'Error fetching rental by id')
  }

  const fetchReviewById = async (id: string) => {
    await fetchData(() => reviewService.getById(id), 'Error fetching review by id')
  }

  const fetchIncidentById = async (id: string) => {
    await fetchData(() => incidentService.getById(id), 'Error fetching incident by id')
  }

  const fetchUserById = async (id: string) => {
    await fetchData(() => userServiceInstance.getById(id), 'Error fetching user by id')
  }

  // Category
  const fetchCategoryByName = async (name: string) => {
    await fetchData(
      () => categoryService.findByExactValue('name', name),
      'Error fetching category by name',
    )
  }

  const fetchParentCategories = async () => {
    await fetchData(
      () => categoryServiceInstance.getParentCategories(),
      'Error fetching parent categories',
    )
  }

  const fetchChildrenCategoriesByParentId = async (parent_id: string) => {
    await fetchData(
      () => categoryService.findByExactValue('parent_id', parent_id),
      'Error fetching child categories by parent id',
    )
  }

  // Product
  const fetchProductByName = async (name: string) => {
    await fetchData(
      () => productService.findByExactValue('name', name),
      'Error fetching products by name',
    )
  }

  const fetchProductsByName = async (name: string) => {
    await fetchData(
      () => productService.findByLikeValue('name', name),
      'Error fetching products by name',
    )
  }

  const fetchProductsByCategoryId = async (category_id: string) => {
    await fetchData(
      () => productService.findByExactValue('category_id', category_id),
      'Error fetching products by category id',
    )
  }

  // Item
  const fetchItemBySerialNumber = async (serial_number: string) => {
    await fetchData(
      () => itemService.findByExactValue('serial_number', serial_number),
      'Error fetching item by serial number',
    )
  }

  const fetchItemsByProductId = async (product_id: string) => {
    await fetchData(
      () => itemService.findByExactValue('product_id', product_id),
      'Error fetching items by product id',
    )
  }

  const fetchOperationalItemsByProductId = async (product_id: string) => {
    await fetchData(
      () => itemServiceInstance.getOperationalItemsByProductId(product_id),
      'Error fetching available items by product id',
    )
  }

  const fetchNonOperationalItemsByProductId = async (product_id: string) => {
    await fetchData(
      () => itemServiceInstance.getNonOperationalItemsByProductId(product_id),
      'Error fetching unavailable items by product id',
    )
  }

  // Rental
  const fetchRentalsByUserId = async (user_id: string) => {
    await fetchData(
      () => rentalService.findByExactValue('user_id', user_id),
      'Error fetching rentals by user id',
    )
  }

  const fetchRentalsByDates = async (dates: [Date, Date]) => {
    await fetchData(
      () => rentalServiceInstance.getRentalsByDates(dates),
      'Error fetching rentals by dates',
    )
  }

  const fetchRentalsByUserIdAndProductId = async (user_id: string, product_id: string) => {
    await fetchData(
      () => rentalServiceInstance.getRentalsByUserIdAndProductId(user_id, product_id),
      'Error fetching rentals by user id and product id',
    )
  }

  const fetchRentalsByDatesAndProductId = async (dates: [Date, Date], product_id: string) => {
    await fetchData(
      () => rentalServiceInstance.getRentalsByDatesAndProductId(dates, product_id),
      'Error fetching rentals by dates and product id',
    )
  }

  // Review
  const fetchReviewsByProductId = async (product_id: string) => {
    await fetchData(
      () => reviewService.findByExactValue('product_id', product_id),
      'Error fetching reviews by product id',
    )
  }

  const fetchReviewsByUserId = async (user_id: string) => {
    await fetchData(
      () => reviewService.findByExactValue('user_id', user_id),
      'Error fetching reviews by user id',
    )
  }

  const fetchReviewByProductIdAndUserId = async (product_id: string, user_id: string) => {
    await fetchData(
      () => reviewServiceInstance.getReviewByProductIdAndUserId(product_id, user_id),
      'Error fetching reviews by product id and user id',
    )
  }

  // Incident
  const fetchIncidentByRentalId = async (rental_id: string) => {
    await fetchData(
      () => incidentService.findByExactValue('rental_id', rental_id),
      'Error fetching incident by rental id',
    )
  }

  const fetchIncidentsByUserId = async (user_id: string) => {
    await fetchData(
      () => incidentService.findByExactValue('user_id', user_id),
      'Error fetching incidents by user id',
    )
  }

  // User
  const fetchThisUser = async () => {
    await fetchData(() => userServiceInstance.getThisUser(), 'Error fetching user by id')
  }

  const fetchUserPfp = async (userId: string) => {
    await fetchData(() => userServiceInstance.getUserPfp(userId), 'Error fetching user pfp')
  }

  return {
    // Services instances
    categoryServiceInstance,
    productServiceInstance,
    itemServiceInstance,
    rentalServiceInstance,
    reviewServiceInstance,
    incidentServiceInstance,
    userServiceInstance,

    // Returns
    isLoading,
    errMsg,
    elems,

    // All
    fetchAllCategories,
    fetchAllProducts,
    fetchAllItems,
    fetchAllRentals,
    fetchAllReviews,
    fetchAllIncidents,

    // By id
    fetchCategoryById,
    fetchProductById,
    fetchItemById,
    fetchRentalById,
    fetchReviewById,
    fetchIncidentById,
    fetchUserById,

    // Category
    fetchCategoryByName,
    fetchParentCategories,
    fetchChildrenCategoriesByParentId,

    // Product
    fetchProductByName,
    fetchProductsByName,
    fetchProductsByCategoryId,

    // Item
    fetchItemBySerialNumber,
    fetchItemsByProductId,
    fetchOperationalItemsByProductId,
    fetchNonOperationalItemsByProductId,

    // Rental
    fetchRentalsByUserId,
    fetchRentalsByDates,
    fetchRentalsByUserIdAndProductId,
    fetchRentalsByDatesAndProductId,

    // Review
    fetchReviewsByProductId,
    fetchReviewsByUserId,
    fetchReviewByProductIdAndUserId,

    // Incident
    fetchIncidentByRentalId,
    fetchIncidentsByUserId,

    // User
    fetchThisUser,
    fetchUserPfp,
  }
}
