import { GenericService } from '@/api/services/GenericService'

import { ItemStatus } from '@/models/Item'
import type { Item } from '@/models/Item'

export class ItemService extends GenericService<Item> {
  private static _instance: ItemService

  private constructor() {
    super('items')
  }

  public static get instance(): ItemService {
    if (!this._instance) {
      this._instance = new ItemService()
    }
    return this._instance
  }

  public async getItemsByProductId(product_id: string): Promise<Item[]> {
    const { data, error } = await this.supabaseQuery().select().eq('product_id', product_id)
    if (error) throw new Error(error.message)
    return data
  }

  public async getOperationalItemsByProductId(product_id: string): Promise<Item[]> {
    const { data, error } = await this.supabaseQuery()
      .select()
      .eq('product_id', product_id)
      .eq('status', ItemStatus.Operational)
    if (error) throw new Error(error.message)
    return data
  }

  public async getNonOperationalItemsByProductId(product_id: string): Promise<Item[]> {
    const { data, error } = await this.supabaseQuery()
      .select()
      .eq('product_id', product_id)
      .eq('status', ItemStatus.NonOperational)
    if (error) throw new Error(error.message)
    return data
  }
}
