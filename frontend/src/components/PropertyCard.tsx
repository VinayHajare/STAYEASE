import React from 'react';
import type { Property } from '@/types/Property.types';
import { 
  PROPERTY_TYPES, 
  PROPERTY_STATUS,
  FURNISHING_STATUS,
  PARKING_OPTIONS,
  TENANT_PREFERENCES 
} from '@/types/Property.types';
import { formatCurrencyOptional } from '@/utils/formatCurrency';

interface PropertyCardProps {
  property: Property;
  onViewDetails: (property: Property) => void;
  onEdit?: (property: Property) => void;
  onDelete?: (property: Property) => void;
  showActions?: boolean;
}

export function PropertyCard({ 
  property, 
  onViewDetails, 
  onEdit, 
  onDelete, 
  showActions = false 
}: PropertyCardProps) {
  // Convert arrays to lookup objects for better performance
  const propertyTypeMap = Object.fromEntries(
    PROPERTY_TYPES.map(item => [item.value, item.label])
  );
  
  const statusMap = Object.fromEntries(
    PROPERTY_STATUS.map(item => [item.value, item])
  );
  
  const furnishingMap = Object.fromEntries(
    FURNISHING_STATUS.map(item => [item.value, item.label])
  );
  
  const parkingMap = Object.fromEntries(
    PARKING_OPTIONS.map(item => [item.value, item.label])
  );
  
  const tenantPrefMap = Object.fromEntries(
    TENANT_PREFERENCES.map(item => [item.value, item.label])
  );

  // Get status color from constants
  const statusInfo = statusMap[property.propertyStatus];
  const statusColor = statusInfo?.color === 'green' ? 'bg-green-100 text-green-800' :
                      statusInfo?.color === 'red' ? 'bg-red-100 text-red-800' :
                      statusInfo?.color === 'yellow' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-gray-100 text-gray-800';

  // Use computed fields from backend or create fallbacks
  const displayAddress = property.displayAddress || 
    `${property.address}, ${property.city}, ${property.state} - ${property.postalCode}`;
  
  const statusLabel = property.statusLabel || statusInfo?.label || property.propertyStatus;
  const propertyTypeLabel = property.propertyTypeLabel || 
    propertyTypeMap[property.propertyType] || property.propertyType;

  // Calculate occupied beds percentage (for PG/Hostel properties)
  const occupiedBeds = property.occupiedBeds || 0;
  const totalBeds = property.bedrooms || 1;
  const occupancyPercentage = Math.round((occupiedBeds / totalBeds) * 100);

  // Format other enum values
  const formattedFurnishing = property.furnishingStatus ? 
    furnishingMap[property.furnishingStatus] || property.furnishingStatus : null;
  
  const formattedParking = property.parkingAvailable ? 
    parkingMap[property.parkingAvailable] || property.parkingAvailable : null;
  
  const formattedTenants = property.preferredTenants ? 
    tenantPrefMap[property.preferredTenants] || property.preferredTenants : null;

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-200">
      {/* Property Image with Status Badge */}
      <div className="relative h-48 bg-gradient-to-r from-blue-50 to-gray-100 flex items-center justify-center">
        <div className="absolute top-3 right-3 z-10">
          <span className={`px-2 py-1 text-xs font-medium rounded-full ${statusColor}`}>
            {statusLabel}
          </span>
        </div>
        
        <div className="text-gray-400 text-center z-0">
          <svg className="w-16 h-16 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
          </svg>
          <p className="text-sm">Property Image</p>
        </div>

        {/* Occupancy indicator for PG/Hostel */}
        {(property.propertyType === 'PG' || property.propertyType === 'HOSTEL') && (
          <div className="absolute bottom-3 left-3 right-3">
            <div className="flex items-center justify-between text-xs">
              <span className="text-gray-600">Occupancy: {occupiedBeds}/{totalBeds} beds</span>
              <div className="w-24 bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-green-500 h-2 rounded-full" 
                  style={{ width: `${occupancyPercentage}%` }}
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Property Details */}
      <div className="p-4">
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-lg font-semibold text-gray-900 truncate flex-1">
            {property.name}
          </h3>
          <span className="px-2 py-1 text-xs font-medium text-gray-600 bg-gray-100 rounded-full">
            {propertyTypeLabel}
          </span>
        </div>

        <p className="text-gray-600 text-sm mb-2 line-clamp-2">
          {displayAddress}
        </p>

        {/* Quick Info */}
        <div className="flex items-center text-sm text-gray-500 mb-3">
          <span className="mr-4 flex items-center">
            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            {property.city}
          </span>
          <span className="mr-4 flex items-center">
            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
            {property.bedrooms} Beds
          </span>
          <span className="flex items-center">
            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            {new Date(property.createdAt || '').toLocaleDateString()}
          </span>
        </div>

        {/* Additional Info */}
        <div className="grid grid-cols-2 gap-2 text-xs text-gray-600 mb-3">
          {formattedFurnishing && (
            <div className="flex items-center">
              <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />
              </svg>
              {formattedFurnishing}
            </div>
          )}
          {formattedParking && (
            <div className="flex items-center">
              <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0" />
              </svg>
              {formattedParking}
            </div>
          )}
          {formattedTenants && (
            <div className="flex items-center">
              <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-1.205a9 9 0 01-13.5 3.387" />
              </svg>
              {formattedTenants}
            </div>
          )}
          {property.petsAllowed !== undefined && (
            <div className="flex items-center">
              <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
              {property.petsAllowed ? 'Pets Allowed' : 'No Pets'}
            </div>
          )}
        </div>

        {/* Price Section */}
        <div className="border-t pt-3">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {formatCurrencyOptional(property.monthlyRent)}
              </p>
              <p className="text-sm text-gray-500">per month</p>
            </div>
            
            <div className="text-right">
              <p className="text-sm text-gray-500">Deposit:</p>
              <p className="text-lg font-semibold text-gray-700">
                {formatCurrencyOptional(property.securityDeposit)}
              </p>
            </div>
          </div>
        </div>

        {/* Amenities */}
        {property.amenities && property.amenities.trim() && (
          <div className="mt-3">
            <p className="text-xs text-gray-500 mb-1">Amenities:</p>
            <div className="flex flex-wrap gap-1">
              {property.amenities.split(',').slice(0, 3).map((amenity, index) => (
                <span
                  key={index}
                  className="px-2 py-1 bg-blue-50 text-blue-700 text-xs rounded-full"
                >
                  {amenity.trim()}
                </span>
              ))}
              {property.amenities.split(',').length > 3 && (
                <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                  +{property.amenities.split(',').length - 3} more
                </span>
              )}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="mt-4 flex gap-2">
          <button
            onClick={() => onViewDetails(property)}
            className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors duration-200 text-sm font-medium"
          >
            View Details
          </button>
          
          {showActions && onEdit && (
            <button
              onClick={() => onEdit(property)}
              className="px-3 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors duration-200 text-sm"
              title="Edit Property"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </button>
          )}
          
          {showActions && onDelete && (
            <button
              onClick={() => onDelete(property)}
              className="px-3 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors duration-200 text-sm"
              title="Delete Property"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}