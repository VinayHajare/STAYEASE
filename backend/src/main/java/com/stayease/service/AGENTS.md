# Service Layer - Business Logic

**Overview**: Business logic with transaction management and error handling

## STRUCTURE
```
service/
├── AuthService.java                           # Authentication logic
├── TenantService.java                        # Tenant business logic
├── PropertyService.java                      # Property business logic
├── LeaseService.java                          # Lease agreement logic
├── MaintenanceService.java                    # Maintenance logic
├── PaymentService.java                        # Payment processing
└── impl/                                      # Service implementations
    ├── TenantServiceImpl.java
    ├── PropertyServiceImpl.java
    └── ...
```

## PATTERNS

### Interface/Implementation Pattern
```java
// Interface
public interface TenantService {
    List<TenantDTO> getAllTenants();
    TenantDTO create(CreateTenantRequest request);
    TenantDTO update(UUID uuid, UpdateTenantRequest request);
    void delete(UUID uuid);
}

// Implementation
@Service
@Transactional
@Slf4j
public class TenantServiceImpl implements TenantService {
    
    private final TenantRepository tenantRepository;
    private final TenantMapper tenantMapper;
    
    @Override
    public TenantDTO create(CreateTenantRequest request) {
        // Validation
        if (tenantRepository.existsByEmail(request.getEmail())) {
            throw new DuplicateResourceException("Email already exists");
        }
        
        // Business logic
        Tenant tenant = tenantMapper.toEntity(request);
        tenant = tenantRepository.save(tenant);
        
        return tenantMapper.toDTO(tenant);
    }
}
```

### Conventions
- @Transactional on service classes
- Interface + implementation pattern
- Custom exceptions for business rules
- Logging with @Slf4j and log levels

## ANTI-PATTERNS (THIS PROJECT)
- Missing @Transactional on read operations
- No caching for frequently accessed data
- Business logic scattered across layers
- No audit logging for critical operations

## ERROR HANDLING
```java
public class DuplicateResourceException extends ApiException {
    public DuplicateResourceException(String message) {
        super(message, HttpStatus.CONFLICT);
    }
}

public class ResourceNotFoundException extends ApiException {
    public ResourceNotFoundException(String resource, Object id) {
        super(String.format("%s not found with id: %s", resource, id), 
              HttpStatus.NOT_FOUND);
    }
}
```

## TRANSACTION MANAGEMENT
- @Transactional(readOnly = true) for read operations
- @Transactional with isolation level for critical writes
- Proper exception handling with rollback rules