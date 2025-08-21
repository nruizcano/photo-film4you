import { GenericService } from '@/api/services/GenericService'

import type { Review } from '@/models/Review'

export class ReviewService extends GenericService<Review> {
  private static _instance: ReviewService

  constructor() {
    super('reviews')
  }

  public static get instance(): ReviewService {
    if (!this._instance) {
      this._instance = new ReviewService()
    }
    return this._instance
  }

  public async getReviewByProductIdAndUserId(
    product_id: string,
    user_id: string,
  ): Promise<Review | null> {
    const { data, error } = await this.supabaseQuery()
      .select()
      .eq('product_id', product_id)
      .eq('user_id', user_id)
    if (error) throw new Error(error.message)
    return data[0]
  }
}
