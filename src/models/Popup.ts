import { GenericService } from '@/api/services/GenericService'

import type { ToastPluginApi } from 'vue-toast-notification'

export enum Action {
  create = 'create',
  edit = 'edit',
  delete = 'delete',
}

export class Popup<T extends { id: string }> {
  private readonly _isOpen: boolean
  private readonly _action: Action
  private readonly _input: Partial<T>
  private readonly _GenericServiceInstance: GenericService<T>
  private readonly _unique: string | null
  private readonly _t: (key: string) => string
  private readonly _toast: ToastPluginApi
  private readonly _msg: {
    createSuccess: string
    editSuccess: string
    elemAlreadyExists: string
  }
  private readonly _emit: (event: 'close' | 'done', ...args: unknown[]) => void

  constructor(
    isOpen: boolean,
    action: Action,
    input: Partial<T>,
    GenericServiceInstance: GenericService<T>,
    unique: string | null,
    t: (key: string) => string,
    toast: ToastPluginApi,
    msg: {
      createSuccess: string
      editSuccess: string
      elemAlreadyExists: string
    },
    emit: (event: 'close' | 'done', ...args: unknown[]) => void,
  ) {
    this._isOpen = isOpen
    this._action = action
    this._input = input
    this._GenericServiceInstance = GenericServiceInstance
    this._unique = unique
    this._t = t
    this._toast = toast
    this._msg = msg
    this._emit = emit
  }

  async create(item: T) {
    await this._GenericServiceInstance.create(item)
  }

  async update(item: Partial<T>, id: string) {
    await this._GenericServiceInstance.update(item, id)
  }

  async delete(id: string) {
    await this._GenericServiceInstance.delete(id)
  }

  async handleSubmit() {
    try {
      switch (this._action) {
        case Action.create:
          if (await this.isUnique()) {
            await this.createElem()
            this.close()
          }
          break
        case Action.edit:
          if (await this.isUnique()) {
            await this.updateElem()
            this.close()
          }
          break
        case Action.delete:
          await this.deleteElem()
          this.close()
          break
      }
    } catch (error) {
      console.error('There was an error: ', error)
      this._toast.error(this._t('popup.submitError'))
    }
  }

  async createElem() {
    await this._GenericServiceInstance.create(this._input as T)
    this._toast.success(this._t(this._msg.createSuccess))
  }

  async updateElem() {
    await this._GenericServiceInstance.update(this._input as Partial<T>, this._input.id as string)
    this._toast.success(this._t(this._msg.editSuccess))
  }

  async deleteElem() {
    await this._GenericServiceInstance.delete(this._input.id as string)
    this._toast.success(this._t('popup.deleteSuccess'))
  }

  async isUnique(): Promise<boolean> {
    if (!this._unique) return true
    const key = this._unique as keyof typeof this._input
    const value = this._input[key] as string
    if (!value) return true

    const findElem = await this._GenericServiceInstance.findByExactValue(
      this._unique as string,
      value,
    )

    const foundOtherElems = findElem.filter((elem) => (elem.id as unknown) !== this._input.id)

    const isEquals = foundOtherElems.length > 0 ? true : false

    if (isEquals) {
      this._toast.warning(this._t(this._msg.elemAlreadyExists))
      return false
    }

    return true
  }

  get isOpen() {
    return this._isOpen
  }

  close() {
    this._emit('close')
    this._emit('done')
  }
}
