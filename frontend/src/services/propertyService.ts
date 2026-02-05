import { apiClient } from '@/lib/axios';
import type { 
  Property, 
  PropertyRequest, 
  PropertySearchParams, 
  PropertyCreateParams,
  PropertyUpdateParams,
  PropertyStatsResponse,
  PropertyAnalyticsResponse,
  PageResponse
} from '@/types/Property.types';
import type { ApiResponse } from '@/types/Api.types';

const API_BASE = '/properties';

export const propertyService = {
  // Get all properties with pagination
  async getProperties(params?: PropertySearchParams): Promise<ApiResponse<PageResponse<Property>>> {
    const response = await apiClient.get<ApiResponse<PageResponse<Property>>>(API_BASE, { params });
    return response.data;
  },

  // Get property by ID (database ID)
  async getPropertyById(id: number): Promise<ApiResponse<Property>> {
    const response = await apiClient.get<ApiResponse<Property>>(`${API_BASE}/${id}`);
    return response.data;
  },

  // Get property by UUID
  async getPropertyByUuid(uuid: string): Promise<ApiResponse<Property>> {
    const response = await apiClient.get<ApiResponse<Property>>(`${API_BASE}/uuid/${uuid}`);
    return response.data;
  },

  // Get properties by owner
  async getPropertiesByOwner(
    ownerId: number, 
    params?: { page?: number; size?: number }
  ): Promise<ApiResponse<PageResponse<Property>>> {
    const response = await apiClient.get<ApiResponse<PageResponse<Property>>>(
      `${API_BASE}/owner/${ownerId}`, 
      { params }
    );
    return response.data;
  },

  // Get available properties
  async getAvailableProperties(): Promise<ApiResponse<Property[]>> {
    const response = await apiClient.get<ApiResponse<Property[]>>(`${API_BASE}/available`);
    return response.data;
  },

  // Search properties
  async searchProperties(params: PropertySearchParams): Promise<ApiResponse<PageResponse<Property>>> {
    const response = await apiClient.get<ApiResponse<PageResponse<Property>>>(`${API_BASE}/search`, { params });
    return response.data;
  },

  // Filter available properties
  async filterAvailableProperties(
    filters: Omit<PropertySearchParams, 'keyword' | 'page' | 'size' | 'sortBy' | 'sortDir'>,
    params?: { page?: number; size?: number }
  ): Promise<ApiResponse<PageResponse<Property>>> {
    const response = await apiClient.get<ApiResponse<PageResponse<Property>>>(
      `${API_BASE}/filter`, 
      { params: { ...filters, ...params } }
    );
    return response.data;
  },

  // Get properties by city
  async getPropertiesByCity(city: string): Promise<ApiResponse<Property[]>> {
    const response = await apiClient.get<ApiResponse<Property[]>>(
      `${API_BASE}/city/${encodeURIComponent(city)}`
    );
    return response.data;
  },

  // Create new property
  async createProperty(propertyData: PropertyCreateParams): Promise<ApiResponse<Property>> {
    const response = await apiClient.post<ApiResponse<Property>>(API_BASE, propertyData);
    return response.data;
  },

  // Update existing property by database ID
  async updateProperty({ id, property }: PropertyUpdateParams): Promise<ApiResponse<Property>> {
    const response = await apiClient.patch<ApiResponse<Property>>(`${API_BASE}/${id}`, property);
    return response.data;
  },

  // Delete property by database ID
  async deleteProperty(id: number): Promise<ApiResponse<{ message: string }>> {
    const response = await apiClient.delete<ApiResponse<{ message: string }>>(`${API_BASE}/${id}`);
    return response.data;
  },

  // Get property statistics
  async getPropertyStats(): Promise<ApiResponse<PropertyStatsResponse>> {
    const response = await apiClient.get<ApiResponse<PropertyStatsResponse>>(`${API_BASE}/stats/count`);
    return response.data;
  },

  // Get property count by owner
  async getPropertyCountByOwner(ownerId: number): Promise<ApiResponse<{ count: number }>> {
    const response = await apiClient.get<ApiResponse<{ count: number }>>(
      `${API_BASE}/stats/owner/${ownerId}/count`
    );
    return response.data;
  },

  // Upload property images
  async uploadPropertyImages(propertyId: number, files: File[]): Promise<ApiResponse<{ imageUrls: string[] }>> {
    const formData = new FormData();
    
    files.forEach((file) => {
      formData.append('images', file);
    });

    const response = await apiClient.post<ApiResponse<{ imageUrls: string[] }>>(
      `${API_BASE}/${propertyId}/images`, 
      formData, 
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    return response.data;
  },

  // Delete property image
  async deletePropertyImage(propertyId: number, imageId: number): Promise<ApiResponse<{ message: string }>> {
    const response = await apiClient.delete<ApiResponse<{ message: string }>>(
      `${API_BASE}/${propertyId}/images/${imageId}`
    );
    return response.data;
  },

  // Get property analytics
  async getPropertyAnalytics(
    propertyId: number, 
    period?: 'week' | 'month' | 'year'
  ): Promise<ApiResponse<PropertyAnalyticsResponse>> {
    const response = await apiClient.get<ApiResponse<PropertyAnalyticsResponse>>(
      `${API_BASE}/${propertyId}/analytics`, 
      { params: { period } }
    );
    return response.data;
  },

  // Toggle property availability
  async togglePropertyAvailability(
    propertyId: number, 
    available: boolean
  ): Promise<ApiResponse<Property>> {
    const response = await apiClient.patch<ApiResponse<Property>>(
      `${API_BASE}/${propertyId}/availability`, 
      { isAvailable: available }
    );
    return response.data;
  },

  // Duplicate property
  async duplicateProperty(
    propertyId: number, 
    modifications?: Partial<PropertyRequest>
  ): Promise<ApiResponse<Property>> {
    const response = await apiClient.post<ApiResponse<Property>>(
      `${API_BASE}/${propertyId}/duplicate`, 
      modifications
    );
    return response.data;
  },

  // Export property data
  async exportPropertyData(format: 'csv' | 'excel' | 'pdf', filters?: PropertySearchParams): Promise<void> {
    const response = await apiClient.get(`${API_BASE}/export`, {
      params: { format, ...filters },
      responseType: 'blob'
    });
    
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.download = `properties.${format}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  },

  // Bulk update properties
  async bulkUpdateProperties(
    updates: Array<{ id: number; changes: Partial<PropertyRequest> }>
  ): Promise<ApiResponse<{ updated: number; failed: number }>> {
    const response = await apiClient.put<ApiResponse<{ updated: number; failed: number }>>(
      `${API_BASE}/bulk`, 
      { updates }
    );
    return response.data;
  },

  // Get property types for filters
  async getPropertyTypes(): Promise<Array<{ value: string; label: string }>> {
    return [
      { value: 'APARTMENT', label: 'Apartment' },
      { value: 'HOUSE', label: 'House' },
      { value: 'COMMERCIAL', label: 'Commercial' },
      { value: 'PG', label: 'PG/Hostel' },
      { value: 'HOSTEL', label: 'Hostel' }
    ];
  },

  // Get cities for filters
  async getCities(): Promise<ApiResponse<{ cities: string[] }>> {
    const response = await apiClient.get<ApiResponse<{ cities: string[] }>>(`${API_BASE}/cities`);
    return response.data;
  },

  // Validate property data
  validatePropertyData(property: Partial<PropertyRequest>): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!property.name?.trim()) {
      errors.push('Property name is required');
    } else if (property.name.length > 100) {
      errors.push('Property name must not exceed 100 characters');
    }

    if (!property.address?.trim()) {
      errors.push('Address is required');
    }

    if (!property.city?.trim()) {
      errors.push('City is required');
    }

    if (!property.monthlyRent || property.monthlyRent <= 0) {
      errors.push('Monthly rent must be greater than 0');
    }

    if (!property.securityDeposit || property.securityDeposit < 0) {
      errors.push('Security deposit cannot be negative');
    }

    if (!property.area || property.area <= 0) {
      errors.push('Area must be greater than 0');
    }

    if (!property.bedrooms || property.bedrooms < 0) {
      errors.push('Bedrooms must be 0 or more');
    }

    if (!property.bathrooms || property.bathrooms < 0) {
      errors.push('Bathrooms must be 0 or more');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  },

  // Format property for display
  formatProperty(property: Property): Property {
    const propertyTypeLabels = {
      APARTMENT: 'Apartment',
      HOUSE: 'House',
      COMMERCIAL: 'Commercial',
      PG: 'PG/Hostel',
      HOSTEL: 'Hostel'
    };

    const statusLabels = {
      AVAILABLE: 'Available',
      OCCUPIED: 'Occupied',
      MAINTENANCE: 'Maintenance',
      UNAVAILABLE: 'Unavailable'
    };

    const isAvailable = property.propertyStatus === 'AVAILABLE';
    const totalDeposit = property.monthlyRent + (property.securityDeposit || 0);
    
    return {
      ...property,
      displayAddress: `${property.address}, ${property.city}, ${property.state} - ${property.postalCode}`,
      statusLabel: statusLabels[property.propertyStatus as keyof typeof statusLabels] || property.propertyStatus,
      propertyTypeLabel: propertyTypeLabels[property.propertyType as keyof typeof propertyTypeLabels] || property.propertyType,
      isAvailable,
      totalDeposit,
      rentCurrency: 'INR'
    };
  },

  // Helper to extract data from ApiResponse
  extractData<T>(response: ApiResponse<T>): T {
    if (!response.success) {
      throw new Error(response.message || 'API request failed');
    }
    return response.data;
  },

  // Helper to handle API errors
  handleApiError(error: any): string {
    if (error.response?.data) {
      const apiError = error.response.data as ApiResponse<any>;
      return apiError.message || apiError.error || 'An error occurred';
    }
    return error.message || 'Network error occurred';
  },

  // Convert Property to PropertyRequest for updates
  toPropertyRequest(property: Property): PropertyRequest {
    return {
      name: property.name,
      address: property.address,
      city: property.city,
      state: property.state,
      postalCode: property.postalCode,
      propertyType: property.propertyType,
      bedrooms: property.bedrooms,
      bathrooms: property.bathrooms,
      area: property.area,
      areaUnit: property.areaUnit,
      monthlyRent: property.monthlyRent,
      securityDeposit: property.securityDeposit,
      description: property.description,
      amenities: property.amenities,
      propertyStatus: property.propertyStatus,
      floorNumber: property.floorNumber,
      totalFloors: property.totalFloors,
      facingDirection: property.facingDirection,
      ageOfProperty: property.ageOfProperty,
      parkingAvailable: property.parkingAvailable,
      furnishingStatus: property.furnishingStatus,
      preferredTenants: property.preferredTenants,
      petsAllowed: property.petsAllowed,
      nonVegetarianAllowed: property.nonVegetarianAllowed,
      ownerId: property.ownerId
    };
  }
};