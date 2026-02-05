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
public class PropertyUpdateDTO {
    
    @Size(max = 100, message = "Property name must not exceed 100 characters")
    private String name;
    
    @Size(max = 200, message = "Address must not exceed 200 characters")
    private String address;
    
    @Size(max = 50, message = "City must not exceed 50 characters")
    private String city;
    
    @Size(max = 50, message = "State must not exceed 50 characters")
    private String state;
    
    @Size(max = 20, message = "Postal code must not exceed 20 characters")
    @Pattern(regexp = "^[0-9A-Za-z\\s-]+$", message = "Postal code can only contain letters, numbers, spaces, and hyphens")
    private String postalCode;
    
    private String propertyType;
    
    @Min(value = 0, message = "Number of bedrooms cannot be negative")
    @Max(value = 20, message = "Number of bedrooms cannot exceed 20")
    private Integer bedrooms;
    
    @Min(value = 0, message = "Number of bathrooms cannot be negative")
    @Max(value = 20, message = "Number of bathrooms cannot exceed 20")
    private Integer bathrooms;
    
    @DecimalMin(value = "0.01", message = "Area must be greater than 0")
    @DecimalMax(value = "999999.99", message = "Area must be less than 1,000,000")
    private BigDecimal area;
    
    private String areaUnit;
    
    @DecimalMin(value = "0.01", message = "Monthly rent must be greater than 0")
    @DecimalMax(value = "999999999.99", message = "Monthly rent must be less than 1 billion")
    private BigDecimal monthlyRent;
    
    @DecimalMin(value = "0.00", message = "Security deposit cannot be negative")
    @DecimalMax(value = "999999999.99", message = "Security deposit must be less than 1 billion")
    private BigDecimal securityDeposit;
    
    @Size(max = 1000, message = "Description must not exceed 1000 characters")
    private String description;
    
    private String amenities;
    
    private String propertyStatus;
    
    private String floorNumber;
    
    private String totalFloors;
    
    private String facingDirection;
    
    private Integer ageOfProperty;
    
    private String parkingAvailable;
    
    private String furnishingStatus;
    
    private String preferredTenants;
    
    private Boolean petsAllowed;
    
    private Boolean nonVegetarianAllowed;
}