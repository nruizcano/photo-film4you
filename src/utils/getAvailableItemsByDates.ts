import { useSupabase } from '@/composables/useSupabase'

import type { Item } from '@/models/Item'
import type { Rental } from '@/models/Rental'

const { elems: fetchedItems, fetchOperationalItemsByProductId } = useSupabase()
const { elems: fetchedRentals, fetchRentalsByDatesAndProductId } = useSupabase()

export const getAvailableItemsByDates = async (product_id: string, dates: [Date, Date]) => {
  await Promise.all([
    fetchRentalsByDatesAndProductId(dates, product_id),
    fetchOperationalItemsByProductId(product_id),
  ])

  const rentals = fetchedRentals.value as Rental[]
  const items = fetchedItems.value as Item[]

  if (rentals.length === 0) return items

  const unavailable = new Set(rentals.flatMap((rental) => rental.items))

  return items.filter((item) => unavailable.has(item.id))
}
