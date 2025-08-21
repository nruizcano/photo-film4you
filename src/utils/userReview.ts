import { useSupabase } from '@/composables/useSupabase'

import type { Rental } from '@/models/Rental'
import type { Review } from '@/models/Review'

const { elems: fetchedRentals, fetchRentalsByUserIdAndProductId } = useSupabase()
const { elems: fetchedReview, fetchReviewByProductIdAndUserId } = useSupabase()

export const hasUserRentedAndCompletedRental = async (userId: string, productId: string) => {
  await fetchRentalsByUserIdAndProductId(userId, productId)
  const rentals = fetchedRentals.value as Rental[]

  const hasCompletedRental = rentals.some((rental) => {
    const rentalToDate = new Date(rental.date_to)
    return rentalToDate < new Date()
  })

  return hasCompletedRental
}

export const hasUserReviewed = async (userId: string, productId: string) => {
  await fetchReviewByProductIdAndUserId(productId, userId)
  const reviews = fetchedReview.value as Review
  return reviews ? true : false
}

export const canUserReview = async (userId: string, productId: string) => {
  const hasCompletedARental = await hasUserRentedAndCompletedRental(userId, productId)
  const hasReviewed = await hasUserReviewed(userId, productId)
  return hasCompletedARental && !hasReviewed ? true : false
}
