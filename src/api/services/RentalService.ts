import { GenericService } from '@/api/services/GenericService'

import type { Rental } from '@/models/Rental'

export class RentalService extends GenericService<Rental> {
  private static _instance: RentalService

  constructor() {
    super('rentals')
  }

  public static get instance(): RentalService {
    if (!this._instance) {
      this._instance = new RentalService()
    }
    return this._instance
  }

  public async getRentalsByDates(dates: [Date, Date]): Promise<Rental[]> {
    const [start_date, end_date] = dates
    const { data, error } = await this.supabaseQuery()
      .select()
      .or(`and(date_from.lte.${end_date.toISOString()},date_to.gte.${start_date.toISOString()})`)
    if (error) throw new Error(error.message)
    return data
  }

  public async getRentalsByUserIdAndProductId(
    user_id: string,
    product_id: string,
  ): Promise<Rental[]> {
    const { data, error } = await this.supabaseQuery()
      .select()
      .eq('product_id', product_id)
      .eq('user_id', user_id)
    if (error) throw new Error(error.message)
    return data
  }

  public async getRentalsByDatesAndProductId(
    dates: [Date, Date],
    product_id: string,
  ): Promise<Rental[]> {
    const [startDate, endDate] = dates
    const { data, error } = await this.supabaseQuery()
      .select()
      .eq('product_id', product_id)
      .gte('date_to', startDate.toISOString())
      .lte('date_from', endDate.toISOString())
    if (error) throw new Error(error.message)
    return data
  }
}
