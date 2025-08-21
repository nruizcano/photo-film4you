export enum ItemStatus {
  Operational = 'Operational',
  NonOperational = 'NonOperational',
}

export interface Item {
  id: string
  serial_number: string
  product_id: string
  status: ItemStatus
}
