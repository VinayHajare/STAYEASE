package com.stayease.model.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "tenants")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Tenant {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "uuid", unique = true, nullable = false, updatable = false)
    private UUID uuid;

    @Column(name = "user_id")
    private Long userId;

    @Column(name = "property_id")
    private Long propertyId;

    @Column(name = "aadhar_number", length = 20)
    private String aadharNumber;

    @Column(name = "phone_number", length = 20)
    private String phoneNumber;

    @Column(name = "occupation", length = 100)
    private String occupation;

    @Column(name = "workplace", length = 255)
    private String workplace;

    @Column(name = "family_members", columnDefinition = "TEXT")
    private String familyMembers;

    @Column(name = "aadhar_photo_url", columnDefinition = "TEXT")
    private String aadharPhotoUrl;

    @Column(name = "profile_photo_url", columnDefinition = "TEXT")
    private String profilePhotoUrl;

    @Column(name = "is_verified")
    @Builder.Default
    private Boolean isVerified = false;

    @Column(name = "move_in_date")
    private Instant moveInDate;

    @Column(name = "move_out_date")
    private Instant moveOutDate;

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
