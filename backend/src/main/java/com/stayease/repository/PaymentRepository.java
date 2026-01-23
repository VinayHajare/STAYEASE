package com.stayease.repository;

import com.stayease.model.entity.Payment;
import com.stayease.model.entity.PaymentStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface PaymentRepository extends JpaRepository<Payment, Long> {

    Optional<Payment> findByUuid(UUID uuid);

    List<Payment> findByTenantId(Long tenantId);

    List<Payment> findByLeaseAgreementId(Long leaseAgreementId);

    List<Payment> findByPaymentStatus(PaymentStatus paymentStatus);

    List<Payment> findByTenantIdAndPaymentStatus(Long tenantId, PaymentStatus paymentStatus);

    Optional<Payment> findByRazorpayOrderId(String razorpayOrderId);

    Optional<Payment> findByRazorpayPaymentId(String razorpayPaymentId);
}
