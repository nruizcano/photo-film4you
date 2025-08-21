import { useI18n } from 'vue-i18n'

import type { Variants } from '@/models/StatusIndicatorVariants'
import { ProductStatus } from '@/models/Product'
import { ItemStatus } from '@/models/Item'
import { RentalStatus } from '@/models/Rental'
import { IncidentType, IncidentStatus } from '@/models/Incident'
import { ReviewStatus } from '@/models/Review'

export const useShowTypeStatus = () => {
  const { t } = useI18n()

  const showProductStatus = (): Record<ProductStatus, [string, Variants]> => {
    return {
      [ProductStatus.OutOfStock]: [t('productStatus.outOfStock'), 'red'],
      [ProductStatus.LastUnits]: [t('productStatus.lastUnits'), 'yellow'],
      [ProductStatus.InStock]: [t('productStatus.inStock'), 'green'],
      [ProductStatus.Unknown]: [t('productStatus.unknown'), 'gray'],
    }
  }

  const showItemStatus = (): Record<ItemStatus, [string, Variants]> => {
    return {
      [ItemStatus.Operational]: [t('itemStatus.operational'), 'green'],
      [ItemStatus.NonOperational]: [t('itemStatus.nonOperational'), 'red'],
    }
  }

  const showRentalStatus = (): Record<RentalStatus, [string, Variants]> => {
    return {
      [RentalStatus.Requested]: [t('rentalStatus.requested'), 'yellow'],
      [RentalStatus.InProgress]: [t('rentalStatus.inProgress'), 'blue'],
      [RentalStatus.Completed]: [t('rentalStatus.completed'), 'green'],
      [RentalStatus.Unknown]: [t('rentalStatus.unknown'), 'gray'],
    }
  }

  const translateIncidentType = () => {
    return {
      [IncidentType.Payment]: t('incidentTypes.payment'),
      [IncidentType.ProductNotReceived]: t('incidentTypes.productNotReceived'),
      [IncidentType.ProductLost]: t('incidentTypes.productLost'),
      [IncidentType.ProductDamaged]: t('incidentTypes.productDamaged'),
      [IncidentType.Other]: t('incidentTypes.other'),
    }
  }

  const showIncidentStatus = (): Record<IncidentStatus, [string, Variants]> => {
    return {
      [IncidentStatus.Open]: [t('incidentStatus.open'), 'blue'],
      [IncidentStatus.Closed]: [t('incidentStatus.closed'), 'green'],
    }
  }

  const showReviewStatus = (): Record<ReviewStatus, [string, Variants]> => {
    return {
      [ReviewStatus.Reviewed]: [t('reviewStatus.reviewed'), 'green'],
      [ReviewStatus.NotReviewed]: [t('reviewStatus.notReviewed'), 'red'],
      [ReviewStatus.CantReview]: [t('reviewStatus.cantReview'), 'blue'],
      [ReviewStatus.Unknown]: [t('reviewStatus.unknown'), 'gray'],
    }
  }

  return {
    showProductStatus,
    showItemStatus,
    showRentalStatus,
    translateIncidentType,
    showIncidentStatus,
    showReviewStatus,
  }
}

