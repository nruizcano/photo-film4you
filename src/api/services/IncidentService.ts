import { GenericService } from '@/api/services/GenericService'

import type { Incident } from '@/models/Incident'

export class IncidentService extends GenericService<Incident> {
  private static _instance: IncidentService

  constructor() {
    super('incidents')
  }

  public static get instance(): IncidentService {
    if (!this._instance) {
      this._instance = new IncidentService()
    }
    return this._instance
  }
}
