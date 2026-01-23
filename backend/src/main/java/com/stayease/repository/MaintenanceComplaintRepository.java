package com.stayease.repository;

import com.stayease.model.entity.MaintenanceComplaint;
import com.stayease.model.entity.ComplaintStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface MaintenanceComplaintRepository extends JpaRepository<MaintenanceComplaint, Long> {

    Optional<MaintenanceComplaint> findByUuid(UUID uuid);

    List<MaintenanceComplaint> findByTenantId(Long tenantId);

    List<MaintenanceComplaint> findByPropertyId(Long propertyId);

    List<MaintenanceComplaint> findByStatus(ComplaintStatus status);

    List<MaintenanceComplaint> findByTenantIdAndStatus(Long tenantId, ComplaintStatus status);

    List<MaintenanceComplaint> findByPropertyIdAndStatus(Long propertyId, ComplaintStatus status);
}
