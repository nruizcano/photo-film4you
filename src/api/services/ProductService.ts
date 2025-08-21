import { supabasePublic } from '@/api/supabaseClient'
import { GenericService } from '@/api/services/GenericService'

import type { Product } from '@/models/Product'

export class ProductService extends GenericService<Product> {
  private static _instance: ProductService

  private constructor() {
    super('products')
  }

  public static get instance(): ProductService {
    if (!this._instance) {
      this._instance = new ProductService()
    }
    return this._instance
  }

  public async uploadImage(file: File): Promise<string> {
    const bucket = import.meta.env.VITE_PRODUCT_IMGS_BUCKET_NAME

    const randomId = Math.random().toString(36).substring(2, 15)
    const fileExt = file.name.split('.').pop()

    const fileName = `${randomId}.${fileExt}`
    const filePath = `${fileName}`

    const { error } = await supabasePublic.storage
      .from(bucket)
      .upload(filePath, file)

    if (error) throw new Error(error.message)

    const { data } = await supabasePublic.storage
      .from(bucket)
      .getPublicUrl(filePath)

    return data.publicUrl
  }
}
