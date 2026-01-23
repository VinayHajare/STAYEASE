package com.stayease.repository;

import com.stayease.model.entity.Property;
import com.stayease.model.entity.PropertyType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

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
}
