package com.stayease.model.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserDTO {

    private UUID uuid;
    private String email;
    private String name;
    private String phoneNumber;
    private String role;
    private Boolean isActive;
    private Boolean isVerified;
    private Instant createdAt;
}
