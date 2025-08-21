export enum ReviewStatus {
  Reviewed = 'Reviewed',
  NotReviewed = 'NotReviewed',
  CantReview = 'CantReview',
  Unknown = 'Unknown',
}

export interface Review {
  id: string
  product_id: string
  user_id: string
  rating: number
  comments: string | null
  created_at: Date
}
