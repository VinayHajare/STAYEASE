# Controller Layer - REST API

**Overview**: Spring Boot REST controllers with role-based security

## STRUCTURE
```
controller/
├── AuthController.java                         # Authentication endpoints
├── TenantController.java                       # Tenant management
├── PropertyController.java                    # Property management
├── LeaseController.java                        # Lease agreements
├── MaintenanceController.java                  # Maintenance requests
└── PaymentController.java                     # Payment processing
```

## PATTERNS

### Standard Template
```java
@RestController
@RequestMapping("/api/v1/tenants")
@PreAuthorize("hasAnyRole('OWNER', 'TENANT')")
@Slf4j
public class TenantController {
    
    private final TenantService tenantService;
    
    @GetMapping
    public ResponseEntity<ApiResponse<List<TenantDTO>>> getAllTenants() {
        return ResponseEntity.ok(
            ApiResponse.success(tenantService.getAllTenants())
        );
    }
    
    @PostMapping
    @PreAuthorize("hasRole('OWNER')")
    public ResponseEntity<ApiResponse<TenantDTO>> createTenant(
            @Valid @RequestBody CreateTenantRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.success(tenantService.create(request)));
    }
}
```

### Conventions
- Base path: `/api/v1/{resource}`
- Security: @PreAuthorize on class/method level
- Validation: @Valid on request bodies
- Response: ResponseEntity<ApiResponse<T>>

## ANTI-PATTERNS (THIS PROJECT)
- Missing @Valid annotations on request bodies
- No pagination in list endpoints
- Inconsistent error handling
- Missing rate limiting for public endpoints

## RESPONSE FORMAT
```java
// Success
{
  "success": true,
  "message": "Tenant created successfully",
  "data": { ... }
}

// Error  
{
  "success": false,
  "message": "Resource not found",
  "error": { "status": 404, "code": "NOT_FOUND" }
}
```

## SECURITY NOTES
- ROLE_OWNER: Full access to resources
- ROLE_TENANT: Access to own tenant data only
- ROLE_LAWYER: Read-only access to legal documents