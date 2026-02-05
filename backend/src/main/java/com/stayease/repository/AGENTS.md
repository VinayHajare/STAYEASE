# Repository Layer - Data Access

**Overview**: Spring Data JPA repositories with custom queries

## STRUCTURE
```
repository/
├── UserRepository.java                         # User data access
├── TenantRepository.java                       # Tenant data access
├── PropertyRepository.java                    # Property data access
├── LeaseAgreementRepository.java              # Agreement data access
├── MaintenanceRepository.java                  # Maintenance data access
└── PaymentRepository.java                     # Payment data access
```

## PATTERNS

### Standard Template
```java
@Repository
public interface TenantRepository extends JpaRepository<Tenant, Long> {
    
    // Standard queries
    Optional<Tenant> findByUuid(UUID uuid);
    List<Tenant> findByPropertyId(Long propertyId);
    List<Tenant> findByStatus(TenantStatus status);
    
    // Custom queries
    @Query("SELECT t FROM Tenant t WHERE t.email = :email")
    Optional<Tenant> findByEmailIgnoreCase(@Param("email") String email);
    
    // Native queries for complex cases
    @Query(value = "SELECT COUNT(*) FROM tenants WHERE property_id = :propertyId", 
           nativeQuery = true)
    Long countByPropertyId(@Param("propertyId") Long propertyId);
}
```

### Naming Conventions
- Methods: findBy{FieldName}, countBy{FieldName}, existsBy{FieldName}
- Complex criteria: findBy{Field1}And{Field2}, findBy{Field}OrderBy{Field}
- Native queries: @Query with nativeQuery = true

## ANTI-PATTERNS (THIS PROJECT)
- Missing @Transactional annotations on custom queries
- No pagination in list queries (can cause memory issues)
- Native SQL instead of JPQL for simple queries
- No query optimization hints (@QueryHints)

## BEST PRACTICES
- Use Optional for single result queries
- Add @Modifying for update/delete queries
- Consider pagination for large result sets
- Use entity graphs for complex fetches