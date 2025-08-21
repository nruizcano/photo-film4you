export enum IncidentType {
  Payment = 'Payment',
  ProductNotReceived = 'ProductNotReceived',
  ProductLost = 'ProductLost',
  ProductDamaged = 'ProductDamaged',
  Other = 'Other',
}

export enum IncidentStatus {
  Open = 'Open',
  Closed = 'Closed',
}

export interface Incident {
  id: string
  rental_id: string
  user_id: string
  type: IncidentType
  description: string
  status: IncidentStatus
  created_at: Date
}
