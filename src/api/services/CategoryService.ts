import { GenericService } from '@/api/services/GenericService'

import type { Category } from '@/models/Category'

export class CategoryService extends GenericService<Category> {
  private static _instance: CategoryService

  private constructor() {
    super('categories')
  }

  public static get instance(): CategoryService {
    if (!this._instance) {
      this._instance = new CategoryService()
    }
    return this._instance
  }

  public async getParentCategories(): Promise<Category[]> {
    const { data, error } = await this.supabaseQuery().select().is('parent_id', null)
    if (error) throw new Error(error.message)
    return data
  }
}
