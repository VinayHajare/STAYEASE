# Entity Layer - JPA Patterns

**Pattern**: Standard Spring Data JPA with Lombok

## STRUCTURE
```
entity/
├── User.java, Tenant.java, Property.java      # Core business entities
├── LeaseAgreement.java                        # Relationships entity
├── MaintenanceComplaint.java                  # Activity entity
├── Payment.java                               # Transaction entity
├── *Status.java, *Type.java                   # Enums (7 total)
```

## ENTITY PATTERNS

### Standard Template
```java
@Entity
@Table(name = "plural_table_name")
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class EntityName {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "uuid", unique = true, nullable = false, updatable = false)
    private UUID uuid;

    // Timestamps
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at")
    private Instant updatedAt;

    @PrePersist
    protected void onCreate() {
        createdAt = Instant.now();
        updatedAt = Instant.now();
        uuid = UUID.randomUUID();  // CRITICAL: User.java is MISSING this!
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = Instant.now();
    }
}
```

### Naming
- Entities: PascalCase → `User.java`, `Property.java`
- Enums: PascalCase → `UserRole.java`, `LeaseStatus.java`
- Table: plural snake_case → `users`, `lease_agreements`
- Columns: snake_case → `created_at`, `phone_number`
- Booleans: `is_active`, `is_available`, `is_verified`

### Relationships
- Use `Long` for FKs (not Entity references)
- `@Column(name = "fk_id")` explicit column names
- Cascade: explicit in service layer, not entity

### Enums
```java
public enum UserRole {
    OWNER, TENANT, LAWYER  // Mapped via CREATE TYPE in migrations
}
```

## ANTI-PATTERNS (THIS PROJECT)
- **BUG**: User.java - `onCreate()` does NOT generate UUID, violating `nullable = false`
- Don't use `@Embedded` for simple fields
- Don't put business logic in entities
- Don't use LAZY fetching without reason
- No optimistic locking (`@Version`) - potential concurrent update issues

## KNOWN ISSUES
1. **User.java** line ~60: Missing `uuid = UUID.randomUUID()` in `onCreate()`
2. **No BaseEntity** - 6 entities duplicate identical timestamp/uuid boilerplate
3. **No Spring Data Auditing** - Using manual `@PrePersist` instead of `@CreatedDate`
4. **No validation** - Missing `@NotNull`, `@Size`, `@Email` annotations
5. **Manual FKs** - Using `Long propertyId` instead of `@ManyToOne User user`

## REFACTORING CANDIDATES
- Create abstract `BaseEntity` class with shared fields
- Add `@Version` for optimistic locking
- Add bean validation annotations
- Fix User.java UUID generation
