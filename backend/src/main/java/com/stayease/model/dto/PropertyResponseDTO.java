package com.stayease.model.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

import com.stayease.model.entity.PropertyStatus;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PropertyResponseDTO {

    private UUID id;
    private Long serialId;
    private String name;
    private String address;
    private String city;
    private String state;
    private String postalCode;
    private String propertyType;
    private Integer bedrooms;
    private Integer bathrooms;
    private BigDecimal area;
    private String areaUnit;
    private BigDecimal monthlyRent;
    private BigDecimal securityDeposit;
    private String description;
    private String amenities;
    private PropertyStatus propertyStatus;
    private String floorNumber;
    private String totalFloors;
    private String facingDirection;
    private Integer ageOfProperty;
    private String parkingAvailable;
    private String furnishingStatus;
    private String preferredTenants;
    private Boolean petsAllowed;
    private Boolean nonVegetarianAllowed;
    private Long ownerId;
    private String ownerName;
    private String ownerEmail;
    private Instant createdAt;
    private Instant updatedAt;

    // Additional computed fields
    private Boolean isAvailable;
    private String displayAddress;
    private BigDecimal totalDeposit; // security deposit + first month rent
    private String rentCurrency; // INR, USD, etc.
}