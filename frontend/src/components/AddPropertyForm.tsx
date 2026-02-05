import React, { useState, useEffect } from 'react';
import type { PropertyRequest } from '@/types/Property.types';
import {
  PROPERTY_TYPES,
  PROPERTY_STATUS,
  FURNISHING_STATUS,
  PARKING_OPTIONS,
  TENANT_PREFERENCES
} from '@/types/Property.types';

interface AddPropertyFormProps {
  onSubmit: (property: PropertyRequest) => void;
  onCancel: () => void;
  initialData?: Partial<PropertyRequest>;
  loading?: boolean;
}

export function AddPropertyForm({
  onSubmit,
  onCancel,
  initialData = {},
  loading = false
}: AddPropertyFormProps) {
  const [formData, setFormData] = useState<PropertyRequest>({
    name: '',
    address: '',
    city: '',
    state: '',
    postalCode: '',
    propertyType: 'APARTMENT',
    bedrooms: 1,
    bathrooms: 1,
    area: 500,
    areaUnit: 'SQ_FT',
    monthlyRent: 10000,
    securityDeposit: 20000,
    description: '',
    amenities: '',
    propertyStatus: 'AVAILABLE',
    floorNumber: '',
    totalFloors: '',
    facingDirection: undefined,
    ageOfProperty: undefined,
    parkingAvailable: 'YES',
    furnishingStatus: 'UNFURNISHED',
    preferredTenants: 'ANY',
    petsAllowed: false,
    nonVegetarianAllowed: true,
    ...initialData
  });

  const [errors, setErrors] = useState<Partial<Record<keyof PropertyRequest, string>>>({});

  // Reset form when initialData changes
  useEffect(() => {
    if (Object.keys(initialData).length > 0) {
      setFormData(prev => ({
        name: '',
        address: '',
        city: '',
        state: '',
        postalCode: '',
        propertyType: 'APARTMENT',
        bedrooms: 1,
        bathrooms: 1,
        area: 500,
        areaUnit: 'SQ_FT',
        monthlyRent: 10000,
        securityDeposit: 20000,
        description: '',
        amenities: '',
        propertyStatus: 'AVAILABLE',
        floorNumber: '',
        totalFloors: '',
        facingDirection: undefined,
        ageOfProperty: undefined,
        parkingAvailable: 'YES',
        furnishingStatus: 'UNFURNISHED',
        preferredTenants: 'ANY',
        petsAllowed: false,
        nonVegetarianAllowed: true,
        ...initialData
      }));
    }
  }, [initialData]);

  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof PropertyRequest, string>> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Property name is required';
    } else if (formData.name.length > 100) {
      newErrors.name = 'Property name must not exceed 100 characters';
    }

    if (!formData.address.trim()) {
      newErrors.address = 'Address is required';
    } else if (formData.address.length > 200) {
      newErrors.address = 'Address must not exceed 200 characters';
    }

    if (!formData.city.trim()) {
      newErrors.city = 'City is required';
    }

    if (!formData.state.trim()) {
      newErrors.state = 'State is required';
    }

    if (!formData.postalCode.trim()) {
      newErrors.postalCode = 'Postal code is required';
    }

    if (!formData.area || formData.area <= 0) {
      newErrors.area = 'Area must be greater than 0';
    }

    if (!formData.monthlyRent || formData.monthlyRent <= 0) {
      newErrors.monthlyRent = 'Monthly rent must be greater than 0';
    }

    if (formData.securityDeposit < 0) {
      newErrors.securityDeposit = 'Security deposit cannot be negative';
    }

    if (formData.bedrooms < 0) {
      newErrors.bedrooms = 'Number of bedrooms cannot be negative';
    }

    if (formData.bathrooms < 0) {
      newErrors.bathrooms = 'Number of bathrooms cannot be negative';
    }

    if (formData.ageOfProperty !== undefined && formData.ageOfProperty < 0) {
      newErrors.ageOfProperty = 'Property age cannot be negative';
    }

    if (formData.description && formData.description.length > 1000) {
      newErrors.description = 'Description must not exceed 1000 characters';
    }

    if (formData.amenities && formData.amenities.length > 1000) {
      newErrors.amenities = 'Amenities must not exceed 1000 characters';
    }

    if (formData.floorNumber && isNaN(Number(formData.floorNumber))) {
      newErrors.floorNumber = 'Floor number must be a valid number';
    }

    if (formData.totalFloors && isNaN(Number(formData.totalFloors))) {
      newErrors.totalFloors = 'Total floors must be a valid number';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (field: keyof PropertyRequest, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error for this field when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handleNumberChange = (field: keyof PropertyRequest, value: string) => {
    const numValue = value === '' ? 0 : parseFloat(value);
    handleInputChange(field, numValue);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (validateForm()) {
      onSubmit(formData);
    }
  };

  const handleCancel = () => {
    setFormData({
      name: '',
      address: '',
      city: '',
      state: '',
      postalCode: '',
      propertyType: 'APARTMENT',
      bedrooms: 1,
      bathrooms: 1,
      area: 500,
      areaUnit: 'SQ_FT',
      monthlyRent: 10000,
      securityDeposit: 20000,
      description: '',
      amenities: '',
      propertyStatus: 'AVAILABLE',
      floorNumber: '',
      totalFloors: '',
      facingDirection: undefined,
      ageOfProperty: undefined,
      parkingAvailable: 'YES',
      furnishingStatus: 'UNFURNISHED',
      preferredTenants: 'ANY',
      petsAllowed: false,
      nonVegetarianAllowed: true,
      ...initialData
    });
    setErrors({});
    onCancel();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Basic Information */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Basic Information</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
              Property Name *
            </label>
            <input
              type="text"
              id="name"
              value={formData.name}
              onChange={(e) => handleInputChange('name', e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.name ? 'border-red-500' : 'border-gray-300'
                }`}
            />
            {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name}</p>}
          </div>

          <div>
            <label htmlFor="propertyType" className="block text-sm font-medium text-gray-700 mb-1">
              Property Type *
            </label>
            <select
              id="propertyType"
              value={formData.propertyType}
              onChange={(e) => handleInputChange('propertyType', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {PROPERTY_TYPES.map(type => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <label htmlFor="address" className="block text-sm font-medium text-gray-700 mb-1">
              Address *
            </label>
            <textarea
              id="address"
              value={formData.address}
              onChange={(e) => handleInputChange('address', e.target.value)}
              rows={3}
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.address ? 'border-red-500' : 'border-gray-300'
                }`}
            />
            {errors.address && <p className="text-red-500 text-sm mt-1">{errors.address}</p>}
          </div>

          <div>
            <label htmlFor="city" className="block text-sm font-medium text-gray-700 mb-1">
              City *
            </label>
            <input
              type="text"
              id="city"
              value={formData.city}
              onChange={(e) => handleInputChange('city', e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.city ? 'border-red-500' : 'border-gray-300'
                }`}
            />
            {errors.city && <p className="text-red-500 text-sm mt-1">{errors.city}</p>}
          </div>

          <div>
            <label htmlFor="state" className="block text-sm font-medium text-gray-700 mb-1">
              State *
            </label>
            <input
              type="text"
              id="state"
              value={formData.state}
              onChange={(e) => handleInputChange('state', e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.state ? 'border-red-500' : 'border-gray-300'
                }`}
            />
            {errors.state && <p className="text-red-500 text-sm mt-1">{errors.state}</p>}
          </div>

          <div>
            <label htmlFor="postalCode" className="block text-sm font-medium text-gray-700 mb-1">
              Postal Code *
            </label>
            <input
              type="text"
              id="postalCode"
              value={formData.postalCode}
              onChange={(e) => handleInputChange('postalCode', e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.postalCode ? 'border-red-500' : 'border-gray-300'
                }`}
            />
            {errors.postalCode && <p className="text-red-500 text-sm mt-1">{errors.postalCode}</p>}
          </div>
        </div>
      </div>

      {/* Property Details */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Property Details</h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label htmlFor="bedrooms" className="block text-sm font-medium text-gray-700 mb-1">
              Bedrooms *
            </label>
            <input
              type="number"
              id="bedrooms"
              value={formData.bedrooms}
              onChange={(e) => handleNumberChange('bedrooms', e.target.value)}
              min="0"
              step="1"
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.bedrooms ? 'border-red-500' : 'border-gray-300'
                }`}
            />
            {errors.bedrooms && <p className="text-red-500 text-sm mt-1">{errors.bedrooms}</p>}
          </div>

          <div>
            <label htmlFor="bathrooms" className="block text-sm font-medium text-gray-700 mb-1">
              Bathrooms *
            </label>
            <input
              type="number"
              id="bathrooms"
              value={formData.bathrooms}
              onChange={(e) => handleNumberChange('bathrooms', e.target.value)}
              min="0"
              step="1"
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.bathrooms ? 'border-red-500' : 'border-gray-300'
                }`}
            />
            {errors.bathrooms && <p className="text-red-500 text-sm mt-1">{errors.bathrooms}</p>}
          </div>

          <div>
            <label htmlFor="area" className="block text-sm font-medium text-gray-700 mb-1">
              Area *
            </label>
            <div className="flex gap-2">
              <input
                type="number"
                id="area"
                value={formData.area}
                onChange={(e) => handleNumberChange('area', e.target.value)}
                min="0.01"
                step="0.01"
                className={`flex-1 px-3 py-2 border rounded-l-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.area ? 'border-red-500' : 'border-gray-300'
                  }`}
              />
              <select
                value={formData.areaUnit}
                onChange={(e) => handleInputChange('areaUnit', e.target.value)}
                className="px-3 py-2 border border-l-0 border-gray-300 rounded-r-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="SQ_FT">Sq Ft</option>
                <option value="SQ_M">Sq M</option>
                <option value="SQ_YARDS">Sq Yards</option>
              </select>
            </div>
            {errors.area && <p className="text-red-500 text-sm mt-1">{errors.area}</p>}
          </div>
        </div>

        {/* Property Status */}
        <div className="mt-4">
          <label htmlFor="propertyStatus" className="block text-sm font-medium text-gray-700 mb-1">
            Property Status *
          </label>
          <select
            id="propertyStatus"
            value={formData.propertyStatus}
            onChange={(e) => handleInputChange('propertyStatus', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {PROPERTY_STATUS.map(status => (
              <option key={status.value} value={status.value}>
                {status.label}
              </option>
            ))}
          </select>
        </div>

        {/* Floor Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          <div>
            <label htmlFor="floorNumber" className="block text-sm font-medium text-gray-700 mb-1">
              Floor Number
            </label>
            <input
              type="text"
              id="floorNumber"
              value={formData.floorNumber || ''}
              onChange={(e) => handleInputChange('floorNumber', e.target.value)}
              placeholder="e.g., 2, G, Basement"
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.floorNumber ? 'border-red-500' : 'border-gray-300'
                }`}
            />
            {errors.floorNumber && <p className="text-red-500 text-sm mt-1">{errors.floorNumber}</p>}
          </div>

          <div>
            <label htmlFor="totalFloors" className="block text-sm font-medium text-gray-700 mb-1">
              Total Floors
            </label>
            <input
              type="text"
              id="totalFloors"
              value={formData.totalFloors || ''}
              onChange={(e) => handleInputChange('totalFloors', e.target.value)}
              placeholder="e.g., 5, 10+"
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.totalFloors ? 'border-red-500' : 'border-gray-300'
                }`}
            />
            {errors.totalFloors && <p className="text-red-500 text-sm mt-1">{errors.totalFloors}</p>}
          </div>
        </div>
      </div>

      {/* Financial Information */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Financial Information</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="monthlyRent" className="block text-sm font-medium text-gray-700 mb-1">
              Monthly Rent (₹) *
            </label>
            <input
              type="number"
              id="monthlyRent"
              value={formData.monthlyRent}
              onChange={(e) => handleNumberChange('monthlyRent', e.target.value)}
              min="0.01"
              step="0.01"
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.monthlyRent ? 'border-red-500' : 'border-gray-300'
                }`}
            />
            {errors.monthlyRent && <p className="text-red-500 text-sm mt-1">{errors.monthlyRent}</p>}
          </div>

          <div>
            <label htmlFor="securityDeposit" className="block text-sm font-medium text-gray-700 mb-1">
              Security Deposit (₹)
            </label>
            <input
              type="number"
              id="securityDeposit"
              value={formData.securityDeposit}
              onChange={(e) => handleNumberChange('securityDeposit', e.target.value)}
              min="0"
              step="0.01"
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.securityDeposit ? 'border-red-500' : 'border-gray-300'
                }`}
            />
            {errors.securityDeposit && <p className="text-red-500 text-sm mt-1">{errors.securityDeposit}</p>}
          </div>
        </div>
      </div>

      {/* Property Features */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Property Features</h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label htmlFor="facingDirection" className="block text-sm font-medium text-gray-700 mb-1">
              Facing Direction
            </label>
            <select
              id="facingDirection"
              value={formData.facingDirection || ''}
              onChange={(e) => handleInputChange('facingDirection', e.target.value || undefined)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select Direction</option>
              <option value="NORTH">North</option>
              <option value="SOUTH">South</option>
              <option value="EAST">East</option>
              <option value="WEST">West</option>
            </select>
          </div>

          <div>
            <label htmlFor="ageOfProperty" className="block text-sm font-medium text-gray-700 mb-1">
              Property Age (years)
            </label>
            <input
              type="number"
              id="ageOfProperty"
              value={formData.ageOfProperty || ''}
              onChange={(e) => handleNumberChange('ageOfProperty', e.target.value)}
              min="0"
              step="1"
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.ageOfProperty ? 'border-red-500' : 'border-gray-300'
                }`}
            />
            {errors.ageOfProperty && <p className="text-red-500 text-sm mt-1">{errors.ageOfProperty}</p>}
          </div>

          <div>
            <label htmlFor="parkingAvailable" className="block text-sm font-medium text-gray-700 mb-1">
              Parking Available
            </label>
            <select
              id="parkingAvailable"
              value={formData.parkingAvailable}
              onChange={(e) => handleInputChange('parkingAvailable', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {PARKING_OPTIONS.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="furnishingStatus" className="block text-sm font-medium text-gray-700 mb-1">
              Furnishing Status
            </label>
            <select
              id="furnishingStatus"
              value={formData.furnishingStatus}
              onChange={(e) => handleInputChange('furnishingStatus', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {FURNISHING_STATUS.map(status => (
                <option key={status.value} value={status.value}>
                  {status.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="preferredTenants" className="block text-sm font-medium text-gray-700 mb-1">
              Preferred Tenants
            </label>
            <select
              id="preferredTenants"
              value={formData.preferredTenants}
              onChange={(e) => handleInputChange('preferredTenants', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {TENANT_PREFERENCES.map(tenant => (
                <option key={tenant.value} value={tenant.value}>
                  {tenant.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col justify-end space-y-4">
            <div className="flex items-center">
              <input
                type="checkbox"
                id="petsAllowed"
                checked={formData.petsAllowed}
                onChange={(e) => handleInputChange('petsAllowed', e.target.checked)}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label htmlFor="petsAllowed" className="ml-2 block text-sm text-gray-700">
                Pets Allowed
              </label>
            </div>

            <div className="flex items-center">
              <input
                type="checkbox"
                id="nonVegetarianAllowed"
                checked={formData.nonVegetarianAllowed}
                onChange={(e) => handleInputChange('nonVegetarianAllowed', e.target.checked)}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label htmlFor="nonVegetarianAllowed" className="ml-2 block text-sm text-gray-700">
                Non-Vegetarian Allowed
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Additional Information */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Additional Information</h3>

        <div className="space-y-4">
          <div>
            <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <textarea
              id="description"
              value={formData.description || ''}
              onChange={(e) => handleInputChange('description', e.target.value)}
              rows={4}
              placeholder="Describe your property in detail..."
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.description ? 'border-red-500' : 'border-gray-300'
                }`}
            />
            {errors.description && <p className="text-red-500 text-sm mt-1">{errors.description}</p>}
          </div>

          <div>
            <label htmlFor="amenities" className="block text-sm font-medium text-gray-700 mb-1">
              Amenities (comma separated)
            </label>
            <textarea
              id="amenities"
              value={formData.amenities || ''}
              onChange={(e) => handleInputChange('amenities', e.target.value)}
              rows={3}
              placeholder="e.g., WiFi, Parking, Security, Garden, AC, Gym, Swimming Pool, Lift"
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.amenities ? 'border-red-500' : 'border-gray-300'
                }`}
            />
            <p className="text-xs text-gray-500 mt-1">Separate amenities with commas</p>
            {errors.amenities && <p className="text-red-500 text-sm mt-1">{errors.amenities}</p>}
          </div>
        </div>
      </div>

      {/* Form Actions */}
      <div className="flex justify-end gap-3">
        <button
          type="button"
          onClick={handleCancel}
          disabled={loading}
          className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={loading}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? (
            <span className="flex items-center">
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Saving...
            </span>
          ) : initialData.name ? 'Update Property' : 'Add Property'}
        </button>
      </div>
    </form>
  );
}