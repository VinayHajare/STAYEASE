package com.stayease.repository;

import com.stayease.model.entity.Tenant;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface TenantRepository extends JpaRepository<Tenant, Long> {

    Optional<Tenant> findByUuid(UUID uuid);

    List<Tenant> findByPropertyId(Long propertyId);

    List<Tenant> findByUserId(Long userId);

    Optional<Tenant> findByUserIdAndPropertyId(Long userId, Long propertyId);

    List<Tenant> findByIsVerifiedTrue();
}
