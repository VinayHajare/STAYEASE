// Base types matching backend
export interface Property {
  id: string; // UUID
  serialId?: number; // Database ID
  name: string;
  address: string;
  city: string;
  state: string;
  postalCode: string;
  propertyType: 'APARTMENT' | 'HOUSE' | 'COMMERCIAL' | 'PG' | 'HOSTEL';
  bedrooms: number;
  bathrooms: number;
  area: number;
  areaUnit: 'SQ_FT' | 'SQ_M' | 'SQ_YARDS';
  monthlyRent: number;
  securityDeposit: number;
  description?: string;
  amenities?: string;
  propertyStatus: 'AVAILABLE' | 'OCCUPIED' | 'MAINTENANCE' | 'UNAVAILABLE';
  floorNumber?: string;
  totalFloors?: string;
  facingDirection?: 'NORTH' | 'SOUTH' | 'EAST' | 'WEST';
  ageOfProperty?: number;
  parkingAvailable?: 'YES' | 'NO' | 'BOTH';
  furnishingStatus?: 'FULLY_FURNISHED' | 'SEMI_FURNISHED' | 'UNFURNISHED';
  preferredTenants?: 'FAMILY' | 'BACHELORS' | 'COMPANY' | 'ANY';
  petsAllowed?: boolean;
  nonVegetarianAllowed?: boolean;
  ownerId?: number;
  ownerName?: string;
  ownerEmail?: string;
  createdAt?: string;
  updatedAt?: string;
  
  // Backend computed fields
  isAvailable?: boolean;
  displayAddress?: string;
  totalDeposit?: number;
  rentCurrency?: string;
  statusLabel?: string;
  propertyTypeLabel?: string;
  
  // Additional fields from backend entity
  occupiedBeds?: number;
}

export interface PropertyRequest {
  name: string;
  address: string;
  city: string;
  state: string;
  postalCode: string;
  propertyType: 'APARTMENT' | 'HOUSE' | 'COMMERCIAL' | 'PG' | 'HOSTEL';
  bedrooms: number;
  bathrooms: number;
  area: number;
  areaUnit: 'SQ_FT' | 'SQ_M' | 'SQ_YARDS';
  monthlyRent: number;
  securityDeposit: number;
  description?: string;
  amenities?: string;
  propertyStatus: 'AVAILABLE' | 'OCCUPIED' | 'MAINTENANCE' | 'UNAVAILABLE';
  floorNumber?: string;
  totalFloors?: string;
  facingDirection?: 'NORTH' | 'SOUTH' | 'EAST' | 'WEST';
  ageOfProperty?: number;
  parkingAvailable?: 'YES' | 'NO' | 'BOTH';
  furnishingStatus?: 'FULLY_FURNISHED' | 'SEMI_FURNISHED' | 'UNFURNISHED';
  preferredTenants?: 'FAMILY' | 'BACHELORS' | 'COMPANY' | 'ANY';
  petsAllowed?: boolean;
  nonVegetarianAllowed?: boolean;
  ownerId?: number;
}

// API Pagination response matching Spring Page<T>
export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number; // current page number (0-based)
  first: boolean;
  last: boolean;
  empty: boolean;
  sort: {
    sorted: boolean;
    unsorted: boolean;
    empty: boolean;
  };
  pageable: {
    sort: {
      sorted: boolean;
      unsorted: boolean;
      empty: boolean;
    };
    pageNumber: number;
    pageSize: number;
    offset: number;
    paged: boolean;
    unpaged: boolean;
  };
}

// Frontend pagination params
export interface PropertySearchParams {
  keyword?: string;
  page?: number;
  size?: number;
  sortBy?: string;
  sortDir?: 'asc' | 'desc';
  city?: string;
  propertyType?: string;
  minBedrooms?: number;
  maxRent?: number;
}

export interface PropertyCreateParams extends Omit<PropertyRequest, 'ownerId'> {
  ownerId: number;
}

export interface PropertyUpdateParams {
  id: number; // Database ID (not UUID)
  property: PropertyRequest;
}

// Stats response types
export interface PropertyStatsResponse {
  totalProperties: number;
  availableProperties: number;
  occupiedProperties: number;
  cities: string[];
}

export interface PropertyAnalyticsResponse {
  views: number;
  inquiries: number;
  bookings: number;
  revenue: number;
  period: string;
}

// UI component props (unchanged)
export type PropertyListProps = {
  properties: Property[];
  loading?: boolean;
  onPropertyClick?: (property: Property) => void;
  onEditProperty?: (property: Property) => void;
  onDeleteProperty?: (property: Property) => void;
  showActions?: boolean;
  emptyMessage?: string;
};

export type PropertyCardProps = {
  property: Property;
  onViewDetails: (property: Property) => void;
  onEdit?: (property: Property) => void;
  onDelete?: (property: Property) => void;
  showActions?: boolean;
};

export type AddPropertyFormProps = {
  onSubmit: (property: PropertyRequest) => void;
  onCancel: () => void;
  initialData?: Partial<PropertyRequest>;
  loading?: boolean;
};

// Constants for UI (unchanged)
export const PROPERTY_TYPES = [
  { value: 'APARTMENT', label: 'Apartment' },
  { value: 'HOUSE', label: 'House' },
  { value: 'COMMERCIAL', label: 'Commercial' },
  { value: 'PG', label: 'PG/Hostel' },
  { value: 'HOSTEL', label: 'Hostel' }
] as const;

export const PROPERTY_STATUS = [
  { value: 'AVAILABLE', label: 'Available', color: 'green' },
  { value: 'OCCUPIED', label: 'Occupied', color: 'red' },
  { value: 'MAINTENANCE', label: 'Maintenance', color: 'yellow' },
  { value: 'UNAVAILABLE', label: 'Unavailable', color: 'gray' }
] as const;

export const FURNISHING_STATUS = [
  { value: 'FULLY_FURNISHED', label: 'Fully Furnished' },
  { value: 'SEMI_FURNISHED', label: 'Semi Furnished' },
  { value: 'UNFURNISHED', label: 'Unfurnished' }
] as const;

export const PARKING_OPTIONS = [
  { value: 'YES', label: 'Yes' },
  { value: 'NO', label: 'No' },
  { value: 'BOTH', label: 'Both' }
] as const;

export const TENANT_PREFERENCES = [
  { value: 'FAMILY', label: 'Family' },
  { value: 'BACHELORS', label: 'Bachelors' },
  { value: 'COMPANY', label: 'Company' },
  { value: 'ANY', label: 'Any' }
] as const;