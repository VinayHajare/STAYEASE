# DTO Layer - Data Transfer Objects

**Overview**: Lombok DTOs with validation, role-based access patterns

## STRUCTURE
```
dto/
├── UserDTO.java, TenantDTO.java               # Core DTOs
├── PropertyDTO.java, PaymentDTO.java         # Business DTOs
├── *Request.java                              # API request DTOs
├── *Response.java                             # API response DTOs
└── AuthDTO.java                                # Authentication DTOs
```

## PATTERNS

### Standard Template
```java
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class TenantDTO {
    @NotNull private String name;
    @Email private String email;
    @Size(min = 10, max = 15) private String phone;
    private Long propertyId;
    private TenantStatus status;
    
    // Optional fields
    private Instant createdAt;
    private String createdBy;
}
```

### Naming
- DTOs: PascalCase + "DTO" suffix → TenantDTO.java
- Requests: PascalCase + "Request" → CreateTenantRequest.java
- Responses: PascalCase + "Response" → TenantResponse.java

### Validation
- Use `@NotNull`, `@NotBlank` for required fields
- Use `@Email` for email fields
- Use `@Size` for string length constraints
- Use `@Min`, `@Max` for numeric ranges

## ANTI-PATTERNS (THIS PROJECT)
- Missing validation annotations on many DTOs
- No password confirmation fields in AuthDTOs
- DTOs contain business logic (move to services)
- No immutability for response DTOs

## CONVENTIONS
- Use @Data for mutable DTOs, @Value for immutable
- Separate request/response DTOs when validation differs
- Include only fields needed for specific use case
- MapStruct mappers used for DTO ↔ Entity conversion