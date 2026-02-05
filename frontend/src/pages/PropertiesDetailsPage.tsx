import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { propertyService } from '@/services/propertyService';
import type { Property } from '@/types/Property.types';
import { formatCurrency, formatCurrencyOptional } from '@/utils/formatCurrency';
import { propertyUtils } from '@/utils/propertyUtils';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

export function PropertyDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [property, setProperty] = useState<Property | null>(null);
  const [loading, setLoading] = useState(true);
  const [showContactModal, setShowContactModal] = useState(false);

  useEffect(() => {
    loadProperty();
  }, [id]);

  const loadProperty = async () => {
    try {
      setLoading(true);
      let response;
      
      // Try to get by UUID first
      if (id && id.includes('-')) {
        response = await propertyService.getPropertyByUuid(id);
      } else {
        const numericId = parseInt(id || '0');
        response = await propertyService.getPropertyById(numericId);
      }

      if (response.success) {
        setProperty(response.data);
      } else {
        toast.error(response.message || 'Property not found');
        navigate('/properties', { replace: true });
      }
    } catch (error) {
      console.error('Error loading property:', error);
      const errorMessage = propertyService.handleApiError(error);
      toast.error(errorMessage);
      navigate('/properties', { replace: true });
    } finally {
      setLoading(false);
    }
  };

  const handleContactOwner = () => {
    if (property && property.ownerEmail) {
      setShowContactModal(true);
    } else {
      toast.info('Contact information not available for this property');
    }
  };

  const handleSendMessage = (message: string) => {
    // TODO: Implement message sending to backend
    console.log('Sending message to owner:', message);
    toast.success('Message sent to property owner');
    setShowContactModal(false);
  };

  const handleShare = () => {
    if (navigator.share && property) {
      navigator.share({
        title: property.name,
        text: `Check out this property: ${property.name} - ${property.displayAddress}`,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.info('Link copied to clipboard');
    }
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getStatusColor = (status: string): string => {
    const statusInfo = propertyUtils.getPropertyStatusInfo(status);
    const color = statusInfo?.color || 'gray';
    
    switch (color) {
      case 'green': return 'bg-green-100 text-green-800';
      case 'red': return 'bg-red-100 text-red-800';
      case 'yellow': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const isAvailable = property?.propertyStatus === 'AVAILABLE';

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading property details...</p>
        </div>
      </div>
    );
  }

  if (!property) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <svg className="w-16 h-16 mx-auto text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <h3 className="text-lg font-medium text-gray-900 mb-2">Property Not Found</h3>
          <p className="text-gray-500 mb-6">The property you're looking for doesn't exist or has been removed.</p>
          <Link to="/properties" className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700">
            Back to Properties
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <ToastContainer />
      
      <div className="min-h-screen bg-gray-50">
        {/* Breadcrumb */}
        <nav className="bg-white border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex items-center space-x-2 text-sm">
              <Link to="/properties" className="text-gray-500 hover:text-gray-700">
                Properties
              </Link>
              <span className="text-gray-400">/</span>
              <span className="text-gray-900 font-medium truncate">{property.name}</span>
            </div>
          </div>
        </nav>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Property Header */}
          <div className="mb-8">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">{property.name}</h1>
                <div className="flex items-center mt-2 space-x-4">
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(property.propertyStatus)}`}>
                    {propertyUtils.getPropertyStatusInfo(property.propertyStatus)?.label || property.propertyStatus}
                  </span>
                  <span className="text-gray-600">
                    {propertyUtils.getPropertyTypeLabel(property.propertyType)}
                  </span>
                  <span className="text-gray-600">
                    Added {formatDate(property.createdAt)}
                  </span>
                </div>
              </div>

              <div className="flex space-x-3">
                <button
                  onClick={handleContactOwner}
                  disabled={!isAvailable}
                  className={`px-4 py-2 rounded-lg transition-colors ${
                    isAvailable 
                      ? 'bg-blue-600 text-white hover:bg-blue-700' 
                      : 'bg-gray-400 text-gray-200 cursor-not-allowed'
                  }`}
                >
                  Contact Owner
                </button>
                <button
                  onClick={handleShare}
                  className="bg-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-300 transition-colors"
                >
                  Share
                </button>
              </div>
            </div>

            <div className="text-gray-700">
              <svg className="w-5 h-5 inline-block mr-1 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <span>{property.displayAddress || `${property.address}, ${property.city}, ${property.state} - ${property.postalCode}`}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column - Property Images & Details */}
            <div className="lg:col-span-2 space-y-8">
              {/* Property Images */}
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                <div className="h-96 bg-gradient-to-r from-blue-50 to-gray-100 flex items-center justify-center">
                  <div className="text-center">
                    <svg className="w-24 h-24 mx-auto text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <p className="text-gray-500">No images available</p>
                  </div>
                </div>
              </div>

              {/* Property Description */}
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Description</h2>
                <p className="text-gray-700 whitespace-pre-line">
                  {property.description || 'No description provided.'}
                </p>
              </div>

              {/* Amenities */}
              {property.amenities && (
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                  <h2 className="text-xl font-semibold text-gray-900 mb-4">Amenities</h2>
                  <div className="flex flex-wrap gap-2">
                    {property.amenities.split(',').map((amenity, index) => (
                      <span
                        key={index}
                        className="px-3 py-1 bg-blue-50 text-blue-700 text-sm rounded-full"
                      >
                        {amenity.trim()}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Owner Information */}
              {property.ownerName && (
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                  <h2 className="text-xl font-semibold text-gray-900 mb-4">Property Owner</h2>
                  <div className="flex items-center space-x-4">
                    <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center">
                      <span className="text-2xl font-semibold text-gray-600">
                        {property.ownerName.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <h3 className="font-medium text-gray-900">{property.ownerName}</h3>
                      {property.ownerEmail && (
                        <p className="text-gray-600 text-sm">{property.ownerEmail}</p>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Right Column - Price & Specifications */}
            <div className="space-y-6">
              {/* Price Card */}
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="mb-6">
                  <h2 className="text-3xl font-bold text-gray-900 mb-2">
                    {formatCurrency(property.monthlyRent)}
                  </h2>
                  <p className="text-gray-600">per month</p>
                </div>

                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Security Deposit:</span>
                    <span className="font-medium">{formatCurrencyOptional(property.securityDeposit)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Total Deposit:</span>
                    <span className="font-medium">
                      {formatCurrencyOptional((property.monthlyRent || 0) + (property.securityDeposit || 0))}
                    </span>
                  </div>
                  {property.rentCurrency && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Currency:</span>
                      <span className="font-medium">{property.rentCurrency}</span>
                    </div>
                  )}
                </div>

                {isAvailable && (
                  <button
                    onClick={handleContactOwner}
                    className="w-full mt-6 bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium"
                  >
                    Contact Owner
                  </button>
                )}
              </div>

              {/* Specifications */}
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Specifications</h2>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-500">Property Type</p>
                      <p className="font-medium">{propertyUtils.getPropertyTypeLabel(property.propertyType)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Bedrooms</p>
                      <p className="font-medium">{property.bedrooms || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Bathrooms</p>
                      <p className="font-medium">{property.bathrooms || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Area</p>
                      <p className="font-medium">{property.area} {property.areaUnit}</p>
                    </div>
                  </div>

                  {property.floorNumber && (
                    <div>
                      <p className="text-sm text-gray-500">Floor Number</p>
                      <p className="font-medium">{property.floorNumber}</p>
                    </div>
                  )}

                  {property.totalFloors && (
                    <div>
                      <p className="text-sm text-gray-500">Total Floors</p>
                      <p className="font-medium">{property.totalFloors}</p>
                    </div>
                  )}

                  {property.facingDirection && (
                    <div>
                      <p className="text-sm text-gray-500">Facing Direction</p>
                      <p className="font-medium">{property.facingDirection}</p>
                    </div>
                  )}

                  {property.ageOfProperty && (
                    <div>
                      <p className="text-sm text-gray-500">Property Age</p>
                      <p className="font-medium">{property.ageOfProperty} years</p>
                    </div>
                  )}

                  {property.parkingAvailable && (
                    <div>
                      <p className="text-sm text-gray-500">Parking Available</p>
                      <p className="font-medium">{propertyUtils.getParkingLabel(property.parkingAvailable)}</p>
                    </div>
                  )}

                  {property.furnishingStatus && (
                    <div>
                      <p className="text-sm text-gray-500">Furnishing Status</p>
                      <p className="font-medium">{propertyUtils.getFurnishingLabel(property.furnishingStatus)}</p>
                    </div>
                  )}

                  {property.preferredTenants && (
                    <div>
                      <p className="text-sm text-gray-500">Preferred Tenants</p>
                      <p className="font-medium">{propertyUtils.getTenantPreferenceLabel(property.preferredTenants)}</p>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-500">Pets Allowed</p>
                      <p className="font-medium">{property.petsAllowed ? 'Yes' : 'No'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Non-Vegetarian Allowed</p>
                      <p className="font-medium">{property.nonVegetarianAllowed ? 'Yes' : 'No'}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Additional Info */}
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Additional Information</h2>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Property ID:</span>
                    <span className="font-mono text-sm">{property.id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Added on:</span>
                    <span>{formatDate(property.createdAt)}</span>
                  </div>
                  {property.updatedAt && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Last updated:</span>
                      <span>{formatDate(property.updatedAt)}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Contact Owner Modal */}
      {showContactModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Contact Property Owner</h3>
            <p className="text-gray-600 mb-4">
              Send a message to {property.ownerName} about "{property.name}"
            </p>
            <textarea
              className="w-full h-32 px-3 py-2 border border-gray-300 rounded-lg mb-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Write your message here..."
              defaultValue={`Hi, I'm interested in your property "${property.name}" located at ${property.address}, ${property.city}. Could you please provide more details?`}
            />
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setShowContactModal(false)}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={() => handleSendMessage('Interested in property')}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Send Message
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}