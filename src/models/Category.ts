import type { CatalogElement } from '@/models/CatalogElement'

export interface Category extends CatalogElement {
  parent_id: string | null
}
