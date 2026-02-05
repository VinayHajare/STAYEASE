import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { PropertyList } from '@/components/PropertyList';
import { AddPropertyForm } from '@/components/AddPropertyForm';
import { propertyService } from '@/services/propertyService';
import type { 
  Property, 
  PropertySearchParams, 
  PropertyRequest,
  PageResponse, 
  PropertyCreateParams
} from '@/types/Property.types';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

export function PropertiesPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingProperty, setEditingProperty] = useState<Property | null>(null);
  const [pagination, setPagination] = useState({
    page: 0,
    size: 10,
    totalElements: 0,
    totalPages: 0
  });
  const [searchParams, setSearchParams] = useState<PropertySearchParams>({
    page: 0,
    size: 10,
    sortBy: 'createdAt',
    sortDir: 'desc'
  });

  // Toast configuration
  const showSuccessToast = (message: string) => {
    toast.success(message, {
      position: "top-right",
      autoClose: 3000,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true,
    });
  };

  const showErrorToast = (message: string) => {
    toast.error(message, {
      position: "top-right",
      autoClose: 5000,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true,
    });
  };

  useEffect(() => {
    loadProperties();
  }, [searchParams]);

  const loadProperties = async () => {
    try {
      setLoading(true);
      let response;

      if (searchParams.keyword) {
        // Use searchProperties if there's a keyword
        response = await propertyService.searchProperties(searchParams);
      } else {
        // Otherwise, use getProperties
        response = await propertyService.getProperties(searchParams);
      }

      if (response.success) {
        const data = response.data as PageResponse<Property>;
        setProperties(data.content || []);
        setPagination({
          page: data.number || 0,
          size: data.size || 10,
          totalElements: data.totalElements || 0,
          totalPages: data.totalPages || 0
        });
      } else {
        console.error('Failed to load properties:', response.message);
        showErrorToast(response.message || 'Failed to load properties');
      }
    } catch (error) {
      console.error('Error loading properties:', error);
      const errorMessage = propertyService.handleApiError(error);
      showErrorToast(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (keyword: string) => {
    setSearchParams(prev => ({ 
      ...prev, 
      keyword: keyword || undefined,
      page: 0 
    }));
  };

  const handleFilterChange = (filters: Partial<PropertySearchParams>) => {
    setSearchParams(prev => ({ 
      ...prev, 
      ...filters,
      page: 0 
    }));
  };

  const handlePageChange = (page: number) => {
    setSearchParams(prev => ({ ...prev, page }));
  };

  const handlePropertyClick = (property: Property) => {
    // Navigate to property details page
    navigate(`/properties/${property.id}`);
  };

  const handleEditProperty = (property: Property) => {
    setEditingProperty(property);
    setShowAddForm(true);
  };

  const handleDeleteProperty = async (property: Property) => {
    if (!window.confirm(`Are you sure you want to delete "${property.name}"? This action cannot be undone.`)) {
      return;
    }

    try {
      // Use database ID for deletion
      const response = await propertyService.deleteProperty(property.serialId!);
      
      if (response.success) {
        setProperties(prev => prev.filter(p => p.id !== property.id));
        showSuccessToast('Property deleted successfully');
        
        // Reload properties to update pagination counts
        if (properties.length === 1 && pagination.page > 0) {
          // Go to previous page if this was the last item on the page
          handlePageChange(pagination.page - 1);
        } else {
          loadProperties();
        }
      } else {
        showErrorToast(response.message || 'Failed to delete property');
      }
    } catch (error) {
      console.error('Error deleting property:', error);
      const errorMessage = propertyService.handleApiError(error);
      showErrorToast(errorMessage);
    }
  };

  const handleAddProperty = async (propertyData: PropertyRequest) => {
    try {
      if (editingProperty && editingProperty.serialId) {
        // Update existing property
        const response = await propertyService.updateProperty({
          id: editingProperty.serialId,
          property: propertyData
        });
        
        if (response.success) {
          showSuccessToast('Property updated successfully');
          setShowAddForm(false);
          setEditingProperty(null);
          loadProperties();
        } else {
          showErrorToast(response.message || 'Failed to update property');
        }
      } else if (user) {
        // Create new property - backend will set ownerId from authentication
        const createData = {
        ...propertyData,
        ownerId: 0
      } as PropertyCreateParams;
        const response = await propertyService.createProperty(createData);
        
        if (response.success) {
          showSuccessToast('Property created successfully');
          setShowAddForm(false);
          loadProperties();
        } else {
          showErrorToast(response.message || 'Failed to create property');
        }
      } else {
        showErrorToast('You must be logged in to add properties');
        console.error('User not authenticated');
      }
    } catch (error) {
      console.error('Error saving property:', error);
      const errorMessage = propertyService.handleApiError(error);
      showErrorToast(errorMessage);
    }
  };

  const handleCancel = () => {
    setShowAddForm(false);
    setEditingProperty(null);
  };

  const openAddProperty = () => {
    setEditingProperty(null);
    setShowAddForm(true);
  };

  // Get initial form data for editing
  const getInitialFormData = () => {
    if (!editingProperty) return undefined;
    
    return {
      name: editingProperty.name,
      address: editingProperty.address,
      city: editingProperty.city,
      state: editingProperty.state,
      postalCode: editingProperty.postalCode,
      propertyType: editingProperty.propertyType,
      bedrooms: editingProperty.bedrooms,
      bathrooms: editingProperty.bathrooms,
      area: editingProperty.area,
      areaUnit: editingProperty.areaUnit,
      monthlyRent: editingProperty.monthlyRent,
      securityDeposit: editingProperty.securityDeposit,
      description: editingProperty.description || '',
      amenities: editingProperty.amenities || '',
      propertyStatus: editingProperty.propertyStatus,
      floorNumber: editingProperty.floorNumber || '',
      totalFloors: editingProperty.totalFloors || '',
      facingDirection: editingProperty.facingDirection,
      ageOfProperty: editingProperty.ageOfProperty,
      parkingAvailable: editingProperty.parkingAvailable,
      furnishingStatus: editingProperty.furnishingStatus,
      preferredTenants: editingProperty.preferredTenants,
      petsAllowed: editingProperty.petsAllowed,
      nonVegetarianAllowed: editingProperty.nonVegetarianAllowed
    };
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <ToastContainer />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Properties</h1>
              <p className="mt-2 text-gray-600">
                {user?.role === 'OWNER' 
                  ? 'Manage your rental properties and track their performance' 
                  : 'Browse available properties for rent'}
              </p>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
              <div className="relative flex-1 sm:flex-initial">
                <input
                  type="text"
                  placeholder="Search properties..."
                  value={searchParams.keyword || ''}
                  onChange={(e) => handleSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <svg className="w-5 h-5 absolute left-3 top-2.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              
              {user?.role === 'OWNER' && (
                <button
                  onClick={openAddProperty}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors duration-200 font-medium whitespace-nowrap"
                >
                  Add Property
                </button>
              )}
            </div>
          </div>

          {/* Stats Summary */}
          <div className="mt-6 grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
              <div className="flex items-center">
                <div className="flex-shrink-0 bg-blue-100 p-3 rounded-lg">
                  <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Total Properties</p>
                  <p className="text-2xl font-semibold text-gray-900">{pagination.totalElements}</p>
                </div>
              </div>
            </div>

            <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
              <div className="flex items-center">
                <div className="flex-shrink-0 bg-green-100 p-3 rounded-lg">
                  <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Available</p>
                  <p className="text-2xl font-semibold text-gray-900">
                    {properties.filter(p => p.propertyStatus === 'AVAILABLE').length}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
              <div className="flex items-center">
                <div className="flex-shrink-0 bg-red-100 p-3 rounded-lg">
                  <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Occupied</p>
                  <p className="text-2xl font-semibold text-gray-900">
                    {properties.filter(p => p.propertyStatus === 'OCCUPIED').length}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
              <div className="flex items-center">
                <div className="flex-shrink-0 bg-yellow-100 p-3 rounded-lg">
                  <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Maintenance</p>
                  <p className="text-2xl font-semibold text-gray-900">
                    {properties.filter(p => p.propertyStatus === 'MAINTENANCE').length}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Add/Edit Property Form Modal */}
        {showAddForm && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full z-50">
            <div className="relative min-h-screen flex items-center justify-center p-4">
              <div className="relative bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
                <div className="flex justify-between items-center p-6 border-b border-gray-200">
                  <h2 className="text-xl font-semibold text-gray-900">
                    {editingProperty ? 'Edit Property' : 'Add New Property'}
                  </h2>
                  <button
                    onClick={handleCancel}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
                
                <div className="p-6">
                  <AddPropertyForm
                    onSubmit={handleAddProperty}
                    onCancel={handleCancel}
                    initialData={getInitialFormData()}
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Properties List */}
        {!showAddForm && (
          <>
            <PropertyList
              properties={properties}
              loading={loading}
              onPropertyClick={handlePropertyClick}
              onEditProperty={user?.role === 'OWNER' ? handleEditProperty : undefined}
              onDeleteProperty={user?.role === 'OWNER' ? handleDeleteProperty : undefined}
              showActions={user?.role === 'OWNER'}
            />
            
            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <div className="mt-8 flex flex-col sm:flex-row justify-between items-center gap-4">
                <div className="text-sm text-gray-600">
                  Showing {properties.length} of {pagination.totalElements} properties
                  {pagination.totalElements > 0 && (
                    <> (Page {pagination.page + 1} of {pagination.totalPages})</>
                  )}
                </div>
                
                <nav className="flex items-center gap-2">
                  <button
                    onClick={() => handlePageChange(pagination.page - 1)}
                    disabled={pagination.page === 0}
                    className="px-3 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Previous
                  </button>
                  
                  {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                    let pageNum = i;
                    if (pagination.totalPages > 5) {
                      if (pagination.page > 2) {
                        pageNum = pagination.page - 2 + i;
                        if (pageNum >= pagination.totalPages - 2) {
                          pageNum = pagination.totalPages - 5 + i;
                        }
                      }
                    }
                    
                    return (
                      <button
                        key={pageNum}
                        onClick={() => handlePageChange(pageNum)}
                        className={`px-3 py-2 min-w-[40px] border rounded-lg ${pagination.page === pageNum
                            ? 'bg-blue-600 text-white border-blue-600'
                            : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                          }`}
                      >
                        {pageNum + 1}
                      </button>
                    );
                  })}
                  
                  <button
                    onClick={() => handlePageChange(pagination.page + 1)}
                    disabled={pagination.page >= pagination.totalPages - 1}
                    className="px-3 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Next
                  </button>
                </nav>
              </div>
            )}
          </>
        )}

        {/* No Properties State */}
        {!loading && properties.length === 0 && !showAddForm && (
          <div className="text-center py-12">
            <svg className="w-16 h-16 mx-auto text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {user?.role === 'OWNER' ? 'No Properties Yet' : 'No Properties Available'}
            </h3>
            <p className="text-gray-500 mb-6">
              {user?.role === 'OWNER' 
                ? 'Get started by adding your first rental property to manage your portfolio.'
                : 'There are currently no properties available. Please check back later.'
              }
            </p>
            {user?.role === 'OWNER' && (
              <button
                onClick={openAddProperty}
                className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors duration-200 font-medium"
              >
                Add Your First Property
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}