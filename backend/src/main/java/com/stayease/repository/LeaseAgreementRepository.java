package com.stayease.repository;

import com.stayease.model.entity.LeaseAgreement;
import com.stayease.model.entity.LeaseStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface LeaseAgreementRepository extends JpaRepository<LeaseAgreement, Long> {

    Optional<LeaseAgreement> findByUuid(UUID uuid);

    List<LeaseAgreement> findByTenantId(Long tenantId);

    List<LeaseAgreement> findByPropertyId(Long propertyId);

    List<LeaseAgreement> findByLeaseStatus(LeaseStatus leaseStatus);

    List<LeaseAgreement> findByTenantIdAndLeaseStatus(Long tenantId, LeaseStatus leaseStatus);

    Optional<LeaseAgreement> findByTenantIdAndPropertyId(Long tenantId, Long propertyId);
}
