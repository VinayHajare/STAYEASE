package com.stayease.model.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

@Entity
@Table(name = "properties")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Property {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "uuid", unique = true, nullable = false, updatable = false)
    private UUID uuid;

    @Column(name = "owner_id", nullable = false)
    private Long ownerId;

    @Column(nullable = false, length = 255)
    private String name;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String address;

    @Column(name = "city", length = 100)
    private String city;

    @Column(name = "state", length = 100)
    private String state;

    @Column(name = "postal_code", length = 20)
    private String postalCode;

    @Enumerated(EnumType.STRING)
    @Column(name = "property_type", columnDefinition = "property_type", nullable = false, length = 50)
    @JdbcTypeCode(SqlTypes.NAMED_ENUM)
    private PropertyType propertyType;

    @Column(name = "monthly_rent", nullable = false, precision = 12, scale = 2)
    private BigDecimal monthlyRent;

    @Column(name = "security_deposit", precision = 12, scale = 2)
    private BigDecimal securityDeposit;

    @Column(name = "bedrooms", nullable = false)
    @Builder.Default
    private Integer bedrooms = 0;

    @Column(name = "occupied_beds", nullable = false)
    @Builder.Default
    private Integer occupiedBeds = 0;

    @Column(name = "bathrooms")
    @Builder.Default
    private Integer bathrooms = 1;

    @Column(name = "area", precision = 12, scale = 2)
    private BigDecimal area;

    @Column(name = "area_unit", length = 20)
    private String areaUnit;

    @Column(name = "is_available", nullable = false)
    @Builder.Default
    private Boolean isAvailable = true;

    @Enumerated(EnumType.STRING)
    @Column(name = "property_status", columnDefinition = "property_status", nullable = false, length = 50)
    @JdbcTypeCode(SqlTypes.NAMED_ENUM)
    private PropertyStatus propertyStatus;

    @Column(name = "floor_number", length = 10)
    private String floorNumber;

    @Column(name = "total_floors", length = 10)
    private String totalFloors;

    @Column(name = "facing_direction", length = 20)
    private String facingDirection;

    @Column(name = "age_of_property")
    private Integer ageOfProperty;

    @Column(name = "parking_available", length = 10)
    private String parkingAvailable;

    @Column(name = "furnishing_status", length = 50)
    private String furnishingStatus;

    @Column(name = "preferred_tenants", length = 50)
    private String preferredTenants;

    @Column(name = "pets_allowed")
    @Builder.Default
    private Boolean petsAllowed = false;

    @Column(name = "non_vegetarian_allowed")
    @Builder.Default
    private Boolean nonVegetarianAllowed = true;

    @Column(name = "amenities", columnDefinition = "TEXT")
    private String amenities;

    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at")
    private Instant updatedAt;

    @PrePersist
    protected void onCreate() {
        createdAt = Instant.now();
        updatedAt = Instant.now();
        uuid = UUID.randomUUID();
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = Instant.now();
    }
}