package com.stayease.service;

import com.stayease.exception.BadRequestException;
import com.stayease.exception.ResourceNotFoundException;
import com.stayease.model.dto.PropertyRequestDTO;
import com.stayease.model.dto.PropertyResponseDTO;
import com.stayease.model.dto.PropertyUpdateDTO;
import com.stayease.model.entity.Property;
import com.stayease.model.entity.PropertyStatus;
import com.stayease.model.entity.PropertyType;
import com.stayease.model.entity.User;
import com.stayease.repository.PropertyRepository;
import com.stayease.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class PropertyService {

    private final PropertyRepository propertyRepository;
    private final UserRepository userRepository;

    @Transactional
    public PropertyResponseDTO createProperty(PropertyRequestDTO requestDTO, Long ownerId) {
        log.info("Creating new property for owner ID: {}", ownerId);

        User owner = userRepository.findById(ownerId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", ownerId));

        Property property = convertToEntity(requestDTO);
        property.setOwnerId(ownerId);

        Property savedProperty = propertyRepository.save(property);
        log.info("Property created successfully with ID: {}", savedProperty.getId());

        return convertToResponseDTO(savedProperty, owner);
    }

    public PropertyResponseDTO getPropertyById(Long id) {
        Property property = propertyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Property", "id", id));

        User owner = userRepository.findById(property.getOwnerId()).orElse(null);
        return convertToResponseDTO(property, owner);
    }

    public PropertyResponseDTO getPropertyByUuid(UUID uuid) {
        Property property = propertyRepository.findByUuid(uuid)
                .orElseThrow(() -> new ResourceNotFoundException("Property", "uuid", uuid));

        User owner = userRepository.findById(property.getOwnerId()).orElse(null);
        return convertToResponseDTO(property, owner);
    }

    public Page<PropertyResponseDTO> getAllProperties(org.springframework.data.domain.Pageable pageable) {
        Page<Property> properties = propertyRepository.findAll(pageable);
        return properties.map(property -> {
            User owner = userRepository.findById(property.getOwnerId()).orElse(null);
            return convertToResponseDTO(property, owner);
        });
    }

    public Page<PropertyResponseDTO> getPropertiesByOwner(Long ownerId, org.springframework.data.domain.Pageable pageable) {
        userRepository.findById(ownerId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", ownerId));

        Page<Property> properties = propertyRepository.findByOwnerId(ownerId, pageable);
        return properties.map(property -> {
            User owner = userRepository.findById(property.getOwnerId()).orElse(null);
            return convertToResponseDTO(property, owner);
        });
    }

    public Page<PropertyResponseDTO> searchAvailableProperties(
            String city,
            PropertyType propertyType,
            Integer minBedrooms,
            BigDecimal maxRent,
            org.springframework.data.domain.Pageable pageable) {

        Page<Property> properties = propertyRepository.findAvailablePropertiesWithFilters(
                city, 
                propertyType != null ? propertyType.name() : null,
                minBedrooms, 
                maxRent, 
                pageable);

        return properties.map(property -> convertToResponseDTO(property, null));
    }

    public Page<PropertyResponseDTO> searchProperties(String keyword, org.springframework.data.domain.Pageable pageable) {
        if (keyword == null || keyword.trim().isEmpty()) {
            throw new BadRequestException("Search keyword cannot be empty");
        }

        Page<Property> properties = propertyRepository.searchProperties(keyword.trim(), pageable);
        return properties.map(property -> convertToResponseDTO(property, null));
    }

    @Transactional
    public PropertyResponseDTO updateProperty(Long id, PropertyUpdateDTO requestDTO) {
        log.info("Updating property with ID: {}", id);

        Property existingProperty = propertyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Property", "id", id));

        updatePropertyFromDTO(existingProperty, requestDTO);
        Property updatedProperty = propertyRepository.save(existingProperty);

        User owner = userRepository.findById(updatedProperty.getOwnerId()).orElse(null);
        log.info("Property updated successfully with ID: {}", updatedProperty.getId());

        return convertToResponseDTO(updatedProperty, owner);
    }

    @Transactional
    public void deleteProperty(Long id) {
        log.info("Deleting property with ID: {}", id);

        Property property = propertyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Property", "id", id));

        if (!property.getIsAvailable()) {
            throw new BadRequestException("Cannot delete property that is currently occupied");
        }

        propertyRepository.delete(property);
        log.info("Property deleted successfully with ID: {}", id);
    }

    public List<PropertyResponseDTO> getAvailableProperties() {
        List<Property> properties = propertyRepository.findByIsAvailableTrue();
        return properties.stream()
                .map(property -> {
                    User owner = userRepository.findById(property.getOwnerId()).orElse(null);
                    return convertToResponseDTO(property, owner);
                })
                .collect(Collectors.toList());
    }

    public List<PropertyResponseDTO> getPropertiesByCity(String city) {
        List<Property> properties = propertyRepository.findByCity(city);
        return properties.stream()
                .map(property -> {
                    User owner = userRepository.findById(property.getOwnerId()).orElse(null);
                    return convertToResponseDTO(property, owner);
                })
                .collect(Collectors.toList());
    }

    public long getPropertyCount() {
        return propertyRepository.count();
    }

    public long getPropertyCountByOwner(Long ownerId) {
        return propertyRepository.countByOwnerId(ownerId);
    }

    private Property convertToEntity(PropertyRequestDTO dto) {
        try {
            return Property.builder()
                    .name(dto.getName())
                    .address(dto.getAddress())
                    .city(dto.getCity())
                    .state(dto.getState())
                    .postalCode(dto.getPostalCode())
                    .propertyType(PropertyType.valueOf(dto.getPropertyType().toUpperCase()))
                    .propertyStatus(PropertyStatus.valueOf(dto.getPropertyStatus().toUpperCase())) // ✅ Add this
                    .monthlyRent(dto.getMonthlyRent())
                    .securityDeposit(dto.getSecurityDeposit())
                    .bedrooms(dto.getBedrooms() != null ? dto.getBedrooms() : 0)
                    .bathrooms(dto.getBathrooms() != null ? dto.getBathrooms() : 1)
                    .area(dto.getArea())
                    .areaUnit(dto.getAreaUnit())
                    .floorNumber(dto.getFloorNumber())
                    .totalFloors(dto.getTotalFloors())
                    .facingDirection(dto.getFacingDirection())
                    .ageOfProperty(dto.getAgeOfProperty())
                    .parkingAvailable(dto.getParkingAvailable())
                    .furnishingStatus(dto.getFurnishingStatus())
                    .preferredTenants(dto.getPreferredTenants())
                    .petsAllowed(dto.getPetsAllowed() != null ? dto.getPetsAllowed() : false)
                    .nonVegetarianAllowed(dto.getNonVegetarianAllowed() != null ? dto.getNonVegetarianAllowed() : true)
                    .occupiedBeds(0)
                    .isAvailable(true)
                    .amenities(dto.getAmenities())
                    .description(dto.getDescription())
                    .build();
        } catch (IllegalArgumentException e) {
            throw new BadRequestException("Invalid property type or status: " + e.getMessage());
        }
    }

    private void updatePropertyFromDTO(Property property, PropertyRequestDTO dto) {
        try {
            property.setName(dto.getName());
            property.setAddress(dto.getAddress());
            property.setCity(dto.getCity());
            property.setState(dto.getState());
            property.setPostalCode(dto.getPostalCode());
            property.setPropertyType(PropertyType.valueOf(dto.getPropertyType().toUpperCase()));
            property.setPropertyStatus(PropertyStatus.valueOf(dto.getPropertyStatus().toUpperCase())); // ✅ Add this
            property.setMonthlyRent(dto.getMonthlyRent());
            property.setSecurityDeposit(dto.getSecurityDeposit());
            property.setBedrooms(dto.getBedrooms() != null ? dto.getBedrooms() : 0);
            property.setBathrooms(dto.getBathrooms() != null ? dto.getBathrooms() : 1);
            property.setArea(dto.getArea());
            property.setAreaUnit(dto.getAreaUnit());
            property.setFloorNumber(dto.getFloorNumber());
            property.setTotalFloors(dto.getTotalFloors());
            property.setFacingDirection(dto.getFacingDirection());
            property.setAgeOfProperty(dto.getAgeOfProperty());
            property.setParkingAvailable(dto.getParkingAvailable());
            property.setFurnishingStatus(dto.getFurnishingStatus());
            property.setPreferredTenants(dto.getPreferredTenants());
            property.setPetsAllowed(dto.getPetsAllowed());
            property.setNonVegetarianAllowed(dto.getNonVegetarianAllowed());
            property.setAmenities(dto.getAmenities());
            property.setDescription(dto.getDescription());
        } catch (IllegalArgumentException e) {
            throw new BadRequestException("Invalid property type or status: " + e.getMessage());
        }
    }

    private void updatePropertyFromDTO(Property property, PropertyUpdateDTO dto) {
        try {
            // Only update fields that are provided (not null)
            if (dto.getName() != null) {
                property.setName(dto.getName());
            }
            if (dto.getAddress() != null) {
                property.setAddress(dto.getAddress());
            }
            if (dto.getCity() != null) {
                property.setCity(dto.getCity());
            }
            if (dto.getState() != null) {
                property.setState(dto.getState());
            }
            if (dto.getPostalCode() != null) {
                property.setPostalCode(dto.getPostalCode());
            }
            if (dto.getPropertyType() != null) {
                property.setPropertyType(PropertyType.valueOf(dto.getPropertyType().toUpperCase()));
            }
            if (dto.getPropertyStatus() != null) {
                property.setPropertyStatus(PropertyStatus.valueOf(dto.getPropertyStatus().toUpperCase()));
            }
            if (dto.getMonthlyRent() != null) {
                property.setMonthlyRent(dto.getMonthlyRent());
            }
            if (dto.getSecurityDeposit() != null) {
                property.setSecurityDeposit(dto.getSecurityDeposit());
            }
            if (dto.getBedrooms() != null) {
                property.setBedrooms(dto.getBedrooms());
            }
            if (dto.getBathrooms() != null) {
                property.setBathrooms(dto.getBathrooms());
            }
            if (dto.getArea() != null) {
                property.setArea(dto.getArea());
            }
            if (dto.getAreaUnit() != null) {
                property.setAreaUnit(dto.getAreaUnit());
            }
            if (dto.getFloorNumber() != null) {
                property.setFloorNumber(dto.getFloorNumber());
            }
            if (dto.getTotalFloors() != null) {
                property.setTotalFloors(dto.getTotalFloors());
            }
            if (dto.getFacingDirection() != null) {
                property.setFacingDirection(dto.getFacingDirection());
            }
            if (dto.getAgeOfProperty() != null) {
                property.setAgeOfProperty(dto.getAgeOfProperty());
            }
            if (dto.getParkingAvailable() != null) {
                property.setParkingAvailable(dto.getParkingAvailable());
            }
            if (dto.getFurnishingStatus() != null) {
                property.setFurnishingStatus(dto.getFurnishingStatus());
            }
            if (dto.getPreferredTenants() != null) {
                property.setPreferredTenants(dto.getPreferredTenants());
            }
            if (dto.getPetsAllowed() != null) {
                property.setPetsAllowed(dto.getPetsAllowed());
            }
            if (dto.getNonVegetarianAllowed() != null) {
                property.setNonVegetarianAllowed(dto.getNonVegetarianAllowed());
            }
            if (dto.getAmenities() != null) {
                property.setAmenities(dto.getAmenities());
            }
            if (dto.getDescription() != null) {
                property.setDescription(dto.getDescription());
            }
        } catch (IllegalArgumentException e) {
            throw new BadRequestException("Invalid property type or status: " + e.getMessage());
        }
    }
    
    private PropertyResponseDTO convertToResponseDTO(Property property, User owner) {
        PropertyResponseDTO dto = new PropertyResponseDTO();
        dto.setId(property.getUuid());
        dto.setSerialId(property.getId());
        dto.setName(property.getName());
        dto.setAddress(property.getAddress());
        dto.setCity(property.getCity());
        dto.setState(property.getState());
        dto.setPostalCode(property.getPostalCode());
        dto.setPropertyType(property.getPropertyType().name());
        dto.setBedrooms(property.getBedrooms());
        dto.setBathrooms(property.getBathrooms());
        dto.setArea(property.getArea());
        dto.setAreaUnit(property.getAreaUnit());
        dto.setMonthlyRent(property.getMonthlyRent());
        dto.setSecurityDeposit(property.getSecurityDeposit());
        dto.setDescription(property.getDescription());
        dto.setAmenities(property.getAmenities());
        dto.setPropertyStatus(property.getPropertyStatus());
        
        dto.setFloorNumber(property.getFloorNumber());
        dto.setTotalFloors(property.getTotalFloors());
        dto.setFacingDirection(property.getFacingDirection());
        dto.setAgeOfProperty(property.getAgeOfProperty());
        dto.setParkingAvailable(property.getParkingAvailable());
        dto.setFurnishingStatus(property.getFurnishingStatus());
        dto.setPreferredTenants(property.getPreferredTenants());
        dto.setPetsAllowed(property.getPetsAllowed());
        dto.setNonVegetarianAllowed(property.getNonVegetarianAllowed());
        
        dto.setOwnerId(property.getOwnerId());
        dto.setCreatedAt(property.getCreatedAt());
        dto.setUpdatedAt(property.getUpdatedAt());

        if (owner != null) {
            dto.setOwnerName(owner.getName());
            dto.setOwnerEmail(owner.getEmail());
        }

        dto.setIsAvailable(property.getIsAvailable());
        dto.setDisplayAddress(String.format("%s, %s, %s - %s", 
                property.getAddress(), property.getCity(), property.getState(), property.getPostalCode()));
        dto.setTotalDeposit(property.getSecurityDeposit() != null ? 
                property.getSecurityDeposit().add(property.getMonthlyRent()) : property.getMonthlyRent());
        dto.setRentCurrency("INR");

        return dto;
    }
}