# Entity Layer - JPA Patterns

**Overview**: JPA entities with Lombok, UUID timestamps, and manual relationships

## STRUCTURE
```
entity/
├── User.java, Tenant.java, Property.java      # Core entities
├── LeaseAgreement.java                        # Relationships
├── MaintenanceComplaint.java                  # Activities  
├── Payment.java                               # Transactions
└── *Status.java, *Type.java                   # Enums (7 total)
```

## PATTERNS

### Standard Template
```java
@Entity @Table(name = "plural_table_name")
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class EntityName {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "uuid", unique = true, nullable = false)
    private UUID uuid;
    
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;
    
    @Column(name = "updated_at") 
    private Instant updatedAt;
    
    @PrePersist protected void onCreate() { createdAt = Instant.now(); }
    @PreUpdate protected void onUpdate() { updatedAt = Instant.now(); }
}
```

### Naming
- Entities: PascalCase → User.java, Property.java
- Tables: plural snake_case → users, lease_agreements  
- Columns: snake_case → created_at, phone_number
- Booleans: is_active, is_available, is_verified

### Relationships
- Use `Long` for FKs (not Entity references)
- `@Column(name = "fk_id")` explicit names
- Cascade handled in service layer

## ANTI-PATTERNS (THIS PROJECT)
- **BUG**: User.java missing UUID generation in @PrePersist
- No BaseEntity class - 6 entities duplicate boilerplate
- Missing validation annotations (@NotNull, @Size, @Email)
- Manual FKs instead of @ManyToOne relationships
- No @Version for optimistic locking

## KNOWN ISSUES
1. User.java line ~60: Missing `uuid = UUID.randomUUID()` 
2. No Spring Data Auditing - using manual @PrePersist
3. Financial fields using BigDecimal (good pattern)