package com.stayease.repository;

import com.stayease.model.entity.Property;
import com.stayease.model.entity.PropertyType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface PropertyRepository extends JpaRepository<Property, Long> {

    Optional<Property> findByUuid(UUID uuid);

    List<Property> findByOwnerId(Long ownerId);

    List<Property> findByOwnerIdAndPropertyType(Long ownerId, PropertyType propertyType);

    List<Property> findByIsAvailableTrue();

    List<Property> findByPropertyType(PropertyType propertyType);

    List<Property> findByIsAvailableTrueAndPropertyType(PropertyType propertyType);

    List<Property> findByCity(String city);

    List<Property> findByOwnerIdAndIsAvailable(Long ownerId, Boolean isAvailable);

    // Advanced search and filtering methods
    @Query(value = "SELECT * FROM properties p WHERE p.is_available = true " +
    	       "AND (:city IS NULL OR LOWER(p.city) = LOWER(CAST(:city AS VARCHAR))) " +
    	       "AND (:propertyType IS NULL OR p.property_type = CAST(:propertyType AS property_type)) " +
    	       "AND (:minBedrooms IS NULL OR p.bedrooms >= CAST(:minBedrooms AS INTEGER)) " +
    	       "AND (:maxRent IS NULL OR p.monthly_rent <= CAST(:maxRent AS NUMERIC))",
    	       countQuery = "SELECT COUNT(*) FROM properties p WHERE p.is_available = true " +
    	                    "AND (:city IS NULL OR LOWER(p.city) = LOWER(CAST(:city AS VARCHAR))) " +
    	                    "AND (:propertyType IS NULL OR p.property_type = CAST(:propertyType AS property_type)) " +
    	                    "AND (:minBedrooms IS NULL OR p.bedrooms >= CAST(:minBedrooms AS INTEGER)) " +
    	                    "AND (:maxRent IS NULL OR p.monthly_rent <= CAST(:maxRent AS NUMERIC))",
    	       nativeQuery = true)
    	Page<Property> findAvailablePropertiesWithFilters(
    	        @Param("city") String city,
    	        @Param("propertyType") String propertyType,
    	        @Param("minBedrooms") Integer minBedrooms,
    	        @Param("maxRent") BigDecimal maxRent,
    	        Pageable pageable);

    @Query("SELECT p FROM Property p WHERE " +
           "LOWER(p.name) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(p.address) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(p.description) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(p.city) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(p.state) LIKE LOWER(CONCAT('%', :keyword, '%'))")
    Page<Property> searchProperties(@Param("keyword") String keyword, Pageable pageable);

    @Query("SELECT p FROM Property p WHERE p.ownerId = :ownerId AND " +
           "(:propertyType IS NULL OR p.propertyType = :propertyType) AND " +
           "(:propertyStatus IS NULL OR p.propertyStatus = :propertyStatus)")
    Page<Property> findOwnerPropertiesWithFilters(
            @Param("ownerId") Long ownerId,
            @Param("propertyType") PropertyType propertyType,
            @Param("propertyStatus") String propertyStatus,
            Pageable pageable);

    Page<Property> findByOwnerId(Long ownerId, Pageable pageable);

    List<Property> findByCityAndPropertyTypeAndIsAvailableTrue(String city, PropertyType propertyType);

    List<Property> findByMonthlyRentBetweenAndIsAvailableTrue(BigDecimal minRent, BigDecimal maxRent);

    List<Property> findByBedroomsGreaterThanEqualAndIsAvailableTrue(Integer minBedrooms);

    List<Property> findByCityContainingIgnoreCaseAndIsAvailableTrue(String city);

    // Count queries for statistics
    long countByOwnerId(Long ownerId);

    long countByOwnerIdAndIsAvailable(Long ownerId, Boolean isAvailable);

    long countByPropertyTypeAndIsAvailableTrue(PropertyType propertyType);

    long countByCityAndIsAvailableTrue(String city);
}
