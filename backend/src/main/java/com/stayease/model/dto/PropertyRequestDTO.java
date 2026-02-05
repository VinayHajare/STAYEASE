package com.stayease.model.dto;

import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PropertyRequestDTO {

    @NotBlank(message = "Property name is required")
    @Size(max = 100, message = "Property name must not exceed 100 characters")
    private String name;

    @NotBlank(message = "Address is required")
    @Size(max = 200, message = "Address must not exceed 200 characters")
    private String address;

    @NotBlank(message = "City is required")
    @Size(max = 50, message = "City must not exceed 50 characters")
    private String city;

    @NotBlank(message = "State is required")
    @Size(max = 50, message = "State must not exceed 50 characters")
    private String state;

    @NotBlank(message = "Postal code is required")
    @Size(max = 20, message = "Postal code must not exceed 20 characters")
    @Pattern(regexp = "^[0-9A-Za-z\\s-]+$", message = "Postal code can only contain letters, numbers, spaces, and hyphens")
    private String postalCode;

    @NotBlank(message = "Property type is required")
    private String propertyType; // APARTMENT, HOUSE, COMMERCIAL, PG, HOSTEL

    @NotNull(message = "Number of bedrooms is required")
    @Min(value = 0, message = "Number of bedrooms cannot be negative")
    @Max(value = 20, message = "Number of bedrooms cannot exceed 20")
    private Integer bedrooms;

    @NotNull(message = "Number of bathrooms is required")
    @Min(value = 0, message = "Number of bathrooms cannot be negative")
    @Max(value = 20, message = "Number of bathrooms cannot exceed 20")
    private Integer bathrooms;

    @NotNull(message = "Area is required")
    @DecimalMin(value = "0.01", message = "Area must be greater than 0")
    @DecimalMax(value = "999999.99", message = "Area must be less than 1,000,000")
    private BigDecimal area;

    @NotBlank(message = "Area unit is required")
    private String areaUnit; // SQ_FT, SQ_M, SQ_YARDS

    @NotNull(message = "Monthly rent is required")
    @DecimalMin(value = "0.01", message = "Monthly rent must be greater than 0")
    @DecimalMax(value = "999999999.99", message = "Monthly rent must be less than 1 billion")
    private BigDecimal monthlyRent;

    @NotNull(message = "Security deposit is required")
    @DecimalMin(value = "0.00", message = "Security deposit cannot be negative")
    @DecimalMax(value = "999999999.99", message = "Security deposit must be less than 1 billion")
    private BigDecimal securityDeposit;

    private String description;

    @Size(max = 1000, message = "Description must not exceed 1000 characters")
    private String amenities;

    @NotNull(message = "Property status is required")
    private String propertyStatus; // AVAILABLE, OCCUPIED, MAINTENANCE, UNAVAILABLE

    private String floorNumber;
    private String totalFloors;
    private String facingDirection; // NORTH, SOUTH, EAST, WEST
    private Integer ageOfProperty;
    private String parkingAvailable; // YES, NO, BOTH
    private String furnishingStatus; // FULLY_FURNISHED, SEMI_FURNISHED, UNFURNISHED
    private String preferredTenants; // FAMILY, BACHELORS, COMPANY, ANY
    private Boolean petsAllowed;
    private Boolean nonVegetarianAllowed;

    private Long ownerId;
}