// utils/propertyUtils.ts
import {
  PROPERTY_TYPES,
  PROPERTY_STATUS,
  FURNISHING_STATUS,
  PARKING_OPTIONS,
  TENANT_PREFERENCES
} from '@/types/Property.types';

export const propertyUtils = {
  getPropertyTypeLabel(type: string): string {
    const found = PROPERTY_TYPES.find(t => t.value === type);
    return found?.label || type;
  },

  getPropertyStatusInfo(status: string) {
    return PROPERTY_STATUS.find(s => s.value === status);
  },

  getFurnishingLabel(type: string): string {
    const found = FURNISHING_STATUS.find(f => f.value === type);
    return found?.label || type;
  },

  getParkingLabel(type: string): string {
    const found = PARKING_OPTIONS.find(p => p.value === type);
    return found?.label || type;
  },

  getTenantPreferenceLabel(type: string): string {
    const found = TENANT_PREFERENCES.find(t => t.value === type);
    return found?.label || type;
  }
};