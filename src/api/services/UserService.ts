import { supabasePublic, supabaseAdmin } from '@/api/supabaseClient'

import type { User } from '@/models/User'

import localDefaultPfp from '@/assets/defaultPfp.png'

const pfpBucketName = import.meta.env.VITE_AVATARS_BUCKET_NAME
const defaultPfpFileName = import.meta.env.VITE_DEFAULT_AVATAR_FILE_NAME

export class UserService {
  private static _instance: UserService

  public static get instance(): UserService {
    if (!this._instance) {
      this._instance = new UserService()
    }
    return this._instance
  }

  public async getThisUser(): Promise<User | null> {
    const { data, error } = await supabasePublic.auth.getUser()

    if (error) throw new Error(error.message)
    if (!data.user) return null

    const user = {
      id: data.user.id,
      full_name: data.user.user_metadata.full_name,
      email: data.user.email as string,
      phone_number: data.user.user_metadata.phone_number,
      isAdmin: data.user.user_metadata.isAdmin,
    }

    return user
  }

  public async getById(id: string): Promise<User | null> {
    const { data, error } = await supabaseAdmin.auth.admin.getUserById(id)
    if (error) throw new Error(error.message)

    const user = {
      id: data.user.id,
      full_name: data.user.user_metadata.full_name,
      email: data.user.email as string,
      phone_number: data.user.user_metadata.phone_number,
      isAdmin: data.user.user_metadata.isAdmin,
    }

    return user
  }

  public async changePassword(email: string): Promise<void> {
    const { error } = await supabasePublic.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    })
    if (error) throw new Error(error.message)
  }

  public async uploadPfp(file: File, userId: string): Promise<void> {
    const fileExt = file.name.split('.').pop()
    const fileName = `${new Date().toISOString()}-${userId}.${fileExt}`
    const filePath = `${userId}/${fileName}`

    const { error } = await supabasePublic.storage.from(pfpBucketName).upload(filePath, file)

    if (error) throw new Error(error.message)
  }

  public async getUserPfp(userId: string): Promise<string> {
    const { data: userFiles, error } = await supabasePublic.storage.from(pfpBucketName).list(userId)

    if (error) throw new Error(error.message)

    const numFiles = userFiles.length

    if (!userFiles || numFiles === 0 || userFiles[0].name === '.emptyFolderPlaceholder') {
      const { data: rootFiles } = await supabasePublic.storage.from(pfpBucketName).list()

      if (!rootFiles || rootFiles[0].name === '.emptyFolderPlaceholder') return localDefaultPfp

      const defaultPfpFile = rootFiles.find((file) => file.name === defaultPfpFileName)
      const fileName = defaultPfpFile?.name

      if (!fileName) return localDefaultPfp

      const { data } = supabasePublic.storage.from(pfpBucketName).getPublicUrl(fileName)

      return data?.publicUrl ?? localDefaultPfp
    }

    const filePath = `/${userId}/${userFiles[numFiles - 1].name}`

    const { data: url } = await supabasePublic.storage.from(pfpBucketName).getPublicUrl(filePath)

    return url.publicUrl
  }
}
