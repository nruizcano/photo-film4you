export enum RentalStatus {
  Requested = 'Requested',
  InProgress = 'InProgress',
  Completed = 'Completed',
  Unknown = 'Unknown',
}

export interface Rental {
  id: string
  user_id: string
  product_id: string
  date_from: Date
  date_to: Date
  items: string[]
}
