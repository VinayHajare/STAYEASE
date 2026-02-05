package com.stayease.controller;

import com.stayease.model.dto.ApiResponse;
import com.stayease.model.dto.PropertyRequestDTO;
import com.stayease.model.dto.PropertyResponseDTO;
import com.stayease.model.dto.PropertyUpdateDTO;
import com.stayease.model.entity.PropertyType;
import com.stayease.model.entity.User;
import com.stayease.repository.UserRepository;
import com.stayease.service.PropertyService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

@Slf4j
@RestController
@RequestMapping("/api/properties")
@RequiredArgsConstructor
@Tag(name = "Property Management", description = "APIs for managing properties")
public class PropertyController {

    private final PropertyService propertyService;
    private final UserRepository userRepository;

    @PostMapping
    @PreAuthorize("hasRole('OWNER')")
    @Operation(summary = "Create a new property", description = "Create a new property for the authenticated owner")
    public ResponseEntity<ApiResponse<PropertyResponseDTO>> createProperty(
            @Valid @RequestBody PropertyRequestDTO requestDTO,
            @AuthenticationPrincipal UserDetails userDetails) {
        
        log.info("Creating property for user: {}", userDetails.getUsername());
        
        // Fetch the user by Username (email)
        User user = userRepository.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> new UsernameNotFoundException("User not found: "+ userDetails.getUsername()));
        // Get the owner id from user
        Long ownerId = user.getId();
        
        PropertyResponseDTO createdProperty = propertyService.createProperty(requestDTO, ownerId);
        
        return ResponseEntity.ok(ApiResponse.<PropertyResponseDTO>builder()
                .success(true)
                .message("Property created successfully")
                .data(createdProperty)
                .build());
    }

    @GetMapping
    @Operation(summary = "Get all properties", description = "Get a paginated list of all properties")
    public ResponseEntity<ApiResponse<Page<PropertyResponseDTO>>> getAllProperties(
            @Parameter(description = "Page number (0-based)") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Page size") @RequestParam(defaultValue = "10") int size,
            @Parameter(description = "Sort field") @RequestParam(defaultValue = "createdAt") String sortBy,
            @Parameter(description = "Sort direction") @RequestParam(defaultValue = "desc") String sortDir) {
        
        Sort sort = sortDir.equalsIgnoreCase("desc") ? 
                Sort.by(sortBy).descending() : Sort.by(sortBy).ascending();
        Pageable pageable = PageRequest.of(page, size, sort);
        
        Page<PropertyResponseDTO> properties = propertyService.getAllProperties(pageable);
        
        return ResponseEntity.ok(ApiResponse.<Page<PropertyResponseDTO>>builder()
                .success(true)
                .message("Properties retrieved successfully")
                .data(properties)
                .build());
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get property by ID", description = "Get a specific property by its ID")
    public ResponseEntity<ApiResponse<PropertyResponseDTO>> getPropertyById(
            @Parameter(description = "Property ID") @PathVariable Long id) {
        
        PropertyResponseDTO property = propertyService.getPropertyById(id);
        
        return ResponseEntity.ok(ApiResponse.<PropertyResponseDTO>builder()
                .success(true)
                .message("Property retrieved successfully")
                .data(property)
                .build());
    }

    @GetMapping("/uuid/{uuid}")
    @Operation(summary = "Get property by UUID", description = "Get a specific property by its UUID")
    public ResponseEntity<ApiResponse<PropertyResponseDTO>> getPropertyByUuid(
            @Parameter(description = "Property UUID") @PathVariable UUID uuid) {
        
        PropertyResponseDTO property = propertyService.getPropertyByUuid(uuid);
        
        return ResponseEntity.ok(ApiResponse.<PropertyResponseDTO>builder()
                .success(true)
                .message("Property retrieved successfully")
                .data(property)
                .build());
    }

    @GetMapping("/owner/{ownerId}")
    @PreAuthorize("hasRole('OWNER') or @securityService.isOwner(#ownerId, authentication)")
    @Operation(summary = "Get properties by owner", description = "Get all properties owned by a specific owner")
    public ResponseEntity<ApiResponse<Page<PropertyResponseDTO>>> getPropertiesByOwner(
            @Parameter(description = "Owner ID") @PathVariable Long ownerId,
            @Parameter(description = "Page number (0-based)") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Page size") @RequestParam(defaultValue = "10") int size) {
        
        Pageable pageable = PageRequest.of(page, size);
        Page<PropertyResponseDTO> properties = propertyService.getPropertiesByOwner(ownerId, pageable);
        
        return ResponseEntity.ok(ApiResponse.<Page<PropertyResponseDTO>>builder()
                .success(true)
                .message("Owner properties retrieved successfully")
                .data(properties)
                .build());
    }

    @GetMapping("/available")
    @Operation(summary = "Get available properties", description = "Get all available properties for rent")
    public ResponseEntity<ApiResponse<List<PropertyResponseDTO>>> getAvailableProperties() {
        
        List<PropertyResponseDTO> properties = propertyService.getAvailableProperties();
        
        return ResponseEntity.ok(ApiResponse.<List<PropertyResponseDTO>>builder()
                .success(true)
                .message("Available properties retrieved successfully")
                .data(properties)
                .build());
    }

    @GetMapping("/search")
    @Operation(summary = "Search properties", description = "Search properties by keyword")
    public ResponseEntity<ApiResponse<Page<PropertyResponseDTO>>> searchProperties(
            @Parameter(description = "Search keyword") @RequestParam String keyword,
            @Parameter(description = "Page number (0-based)") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Page size") @RequestParam(defaultValue = "10") int size) {
        
        Pageable pageable = PageRequest.of(page, size);
        Page<PropertyResponseDTO> properties = propertyService.searchProperties(keyword, pageable);
        
        return ResponseEntity.ok(ApiResponse.<Page<PropertyResponseDTO>>builder()
                .success(true)
                .message("Search completed successfully")
                .data(properties)
                .build());
    }

    @GetMapping("/filter")
    @Operation(summary = "Filter available properties", description = "Filter available properties by various criteria")
    public ResponseEntity<ApiResponse<Page<PropertyResponseDTO>>> filterAvailableProperties(
            @Parameter(description = "City") @RequestParam(required = false) String city,
            @Parameter(description = "Property type") @RequestParam(required = false) PropertyType propertyType,
            @Parameter(description = "Minimum bedrooms") @RequestParam(required = false) Integer minBedrooms,
            @Parameter(description = "Maximum rent") @RequestParam(required = false) BigDecimal maxRent,
            @Parameter(description = "Page number (0-based)") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Page size") @RequestParam(defaultValue = "10") int size) {
        
        Pageable pageable = PageRequest.of(page, size);
        Page<PropertyResponseDTO> properties = propertyService.searchAvailableProperties(
                city, propertyType, minBedrooms, maxRent, pageable);
        
        return ResponseEntity.ok(ApiResponse.<Page<PropertyResponseDTO>>builder()
                .success(true)
                .message("Properties filtered successfully")
                .data(properties)
                .build());
    }

    @GetMapping("/city/{city}")
    @Operation(summary = "Get properties by city", description = "Get all properties in a specific city")
    public ResponseEntity<ApiResponse<List<PropertyResponseDTO>>> getPropertiesByCity(
            @Parameter(description = "City name") @PathVariable String city) {
        
        List<PropertyResponseDTO> properties = propertyService.getPropertiesByCity(city);
        
        return ResponseEntity.ok(ApiResponse.<List<PropertyResponseDTO>>builder()
                .success(true)
                .message("City properties retrieved successfully")
                .data(properties)
                .build());
    }

    @PatchMapping("/{id}")
    @PreAuthorize("hasRole('OWNER') or @securityService.isPropertyOwner(#id, authentication)")
    @Operation(summary = "Update property", description = "Partially update an existing property")
    public ResponseEntity<ApiResponse<PropertyResponseDTO>> updateProperty(
            @Parameter(description = "Property ID") @PathVariable Long id,
            @Valid @RequestBody PropertyUpdateDTO requestDTO) {
        
        PropertyResponseDTO updatedProperty = propertyService.updateProperty(id, requestDTO);
        
        return ResponseEntity.ok(ApiResponse.<PropertyResponseDTO>builder()
                .success(true)
                .message("Property updated successfully")
                .data(updatedProperty)
                .build());
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('OWNER') or @securityService.isPropertyOwner(#id, authentication)")
    @Operation(summary = "Delete property", description = "Delete an existing property")
    public ResponseEntity<ApiResponse<Void>> deleteProperty(
            @Parameter(description = "Property ID") @PathVariable Long id) {
        
        propertyService.deleteProperty(id);
        
        return ResponseEntity.ok(ApiResponse.<Void>builder()
                .success(true)
                .message("Property deleted successfully")
                .build());
    }

    @GetMapping("/stats/count")
    @Operation(summary = "Get property count", description = "Get total number of properties")
    public ResponseEntity<ApiResponse<Long>> getPropertyCount() {
        
        long count = propertyService.getPropertyCount();
        
        return ResponseEntity.ok(ApiResponse.<Long>builder()
                .success(true)
                .message("Property count retrieved successfully")
                .data(count)
                .build());
    }

    @GetMapping("/stats/owner/{ownerId}/count")
    @PreAuthorize("hasRole('OWNER') or @securityService.isOwner(#ownerId, authentication)")
    @Operation(summary = "Get property count by owner", description = "Get number of properties owned by a specific owner")
    public ResponseEntity<ApiResponse<Long>> getPropertyCountByOwner(
            @Parameter(description = "Owner ID") @PathVariable Long ownerId) {
        
        long count = propertyService.getPropertyCountByOwner(ownerId);
        
        return ResponseEntity.ok(ApiResponse.<Long>builder()
                .success(true)
                .message("Owner property count retrieved successfully")
                .data(count)
                .build());
    }
}