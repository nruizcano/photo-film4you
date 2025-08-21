import type { CatalogElement } from '@/models/CatalogElement'

export enum ProductStatus {
  OutOfStock = 'OutOfStock',
  LastUnits = 'LastUnits',
  InStock = 'InStock',
  Unknown = 'Unknown',
}

export interface Product extends CatalogElement {
  brand: string
  model: string
  daily_price: number
  category_id: string
  image: string
}
