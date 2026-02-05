# StayEase - Agent Development Guide

This guide helps AI agents work effectively with the StayEase codebase.

## Project Overview
StayEase is a web-based Rent and Tenant Management System for property owners, PG/hostel managers, and commercial space owners. It automates rent tracking, maintenance requests, legal documentation, and payments.

**Tech Stack:**
- Backend: Java Spring Boot 3.x (JDK 17+)
- Frontend: React.js with TypeScript + Vite
- Database: PostgreSQL with Flyway migrations
- Payments: Razorpay integration
- PDF Generation: iText for receipts, agreements, verification forms
- Authentication: Spring Security + JWT (Role-based: OWNER, TENANT, LAWYER)

## AGENTS.md Hierarchy

```
./AGENTS.md                                    ← Root (this file)
├── backend/src/main/java/com/stayease/
│   ├── model/entity/AGENTS.md                 ← Entity patterns
│   ├── model/dto/AGENTS.md                    ← DTO patterns
│   ├── repository/AGENTS.md                    ← Repository patterns
│   ├── controller/AGENTS.md                   ← Controller patterns
│   └── service/AGENTS.md                      ← Service patterns
├── backend/src/main/resources/db/migration/AGENTS.md          ← Migration patterns
└── frontend/src/
    ├── AGENTS.md                              ← Frontend structure
    └── components/AGENTS.md                   ← Component patterns
```

## Build Commands

### Backend (Maven)
```bash
# Full build with tests
mvn clean install

# Build without tests
mvn clean package -DskipTests

# Run application locally
mvn spring-boot:run

# Run all tests
mvn test

# Run single test class
mvn test -Dtest=UserServiceTest

# Run single test method
mvn test -Dtest=UserServiceTest#shouldReturnUserWhenFound

# Check dependencies
mvn dependency:tree

# Clean build artifacts
mvn clean

# Generate API documentation
mvn swagger-ui-maven-plugin:generate
```

### Frontend (Vite + React + TypeScript)
```bash
# Development server (http://localhost:5173)
npm run dev

# Production build to dist/
npm run build

# Preview production build
npm run preview

# Run all tests once
npm test

# Run tests in watch mode
npm run test:watch

# Run single test file
npm test Button.test.tsx

# Run test at specific line (Vitest 3+)
npm test Button.test.tsx:42

# Lint and auto-fix
npm run lint
npm run lint:fix

# Format with Prettier
npm run format

# TypeScript type check
npx tsc --noEmit
```

## Code Style Guidelines

### Java (Backend)

**Naming Conventions:**
- Classes: PascalCase → UserService, TenantController, PropertyRepository
- Methods: camelCase → getUserById(), calculateRent(), generateReceipt()
- Variables: camelCase → tenantId, monthlyRent, leaseStatus
- Constants: UPPER_SNAKE_CASE → MAX_RENT_AMOUNT, JWT_EXPIRATION_MS
- Packages: lowercase → com.stayease.service, com.stayease.controller
- Test classes: PascalCase + "Test" suffix → UserServiceTest

**Package Structure:**
```
com.stayease/
├── StayEaseApplication.java        # Main entry point
├── controller/                   # REST controllers
│   ├── AuthController.java
│   ├── TenantController.java
│   └── PropertyController.java
├── service/                      # Business logic
│   ├── AuthService.java
│   ├── TenantService.java
│   └── impl/TenantServiceImpl.java
├── repository/                   # JPA repositories
│   ├── UserRepository.java
│   └── TenantRepository.java
├── model/                        # Entities and DTOs
│   ├── entity/User.java, Tenant.java
│   └── dto/TenantDTO.java
├── config/                       # Spring configuration
│   ├── SecurityConfig.java
│   ├── JwtConfig.java
│   └── CorsConfig.java
├── exception/                    # Custom exceptions
│   └── ResourceNotFoundException.java
└── util/                         # Utility classes
    └── PdfGenerator.java
```

**File Naming:**
- Entities: PascalCase → Tenant.java, Property.java, LeaseAgreement.java
- DTOs: PascalCase + "DTO" suffix → TenantDTO.java, PaymentDTO.java
- Controllers: PascalCase + "Controller" suffix → TenantController.java
- Services: PascalCase + "Service" suffix → TenantService.java
- Exceptions: PascalCase + "Exception" suffix → ResourceNotFoundException.java

**Code Style:**
- 4-space indentation (no tabs)
- Opening braces on same line
- Max line length: 120 characters
- Use @Data (Lombok) for DTOs with getters/setters
- Use @Slf4j for logging
- public static final for constants

### TypeScript/React (Frontend)

**Naming Conventions:**
- Components: PascalCase → UserProfile.tsx, Header.tsx, PropertyCard.tsx
- Hooks: camelCase with use prefix → useAuth.ts, useTenantData.ts, usePayments.ts
- Utilities: camelCase → formatCurrency.ts, calculateDueDate.ts
- Types: PascalCase with .types.ts suffix → Tenant.types.ts, API.types.ts
- Constants: UPPER_SNAKE_CASE → API_ENDPOINTS.ts, ROLES.ts
- Tests: Same as source + .test.tsx suffix → UserProfile.test.tsx

**Import Order:**
```typescript
// 1. React & core libraries
import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';

// 2. External libraries
import axios from 'axios';
import { z } from 'zod';
import { toast } from 'react-toastify';

// 3. Internal imports (@/* alias)
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/hooks/useAuth';
import { tenantService } from '@/services/tenantService';
import type { Tenant, Property } from '@/types/Tenant.types';

// 4. Relative imports (same folder)
import './UserProfile.css';
```

**Component Structure:**
```typescript
// 1. Imports
import { useState } from 'react';
import type { User } from '@/types/User.types';

// 2. Types (component-specific only)
interface UserProfileProps {
  user: User;
  onEdit?: () => void;
}

// 3. Component (named export preferred)
export function UserProfile({ user, onEdit }: UserProfileProps) {
  const [isLoading, setIsLoading] = useState(false);
  
  return <div>...</div>;
}
```

## TypeScript Types

Use interfaces for shapes, type aliases for unions:
```typescript
interface Tenant {
  id: string;
  name: string;
  email: string;
  phone?: string;
}

type TenantStatus = 'active' | 'inactive' | 'pending';
type UserRole = 'OWNER' | 'TENANT' | 'LAWYER';

// Import types explicitly
import type { User, Payment } from '@/types/API.types';
```

## Database Conventions

**Table Naming:**
- Plural snake_case → tenants, properties, lease_agreements, maintenance_complaints
- Foreign keys: {table}_id → tenant_id, property_id, lease_agreement_id
- Timestamps: created_at, updated_at (always use TIMESTAMPTZ)
- Boolean: is_{condition} → is_active, is_available, is_verified

**Primary Keys:**
- Use UUID → id UUID PRIMARY KEY DEFAULT gen_random_uuid()

**Financial Data:**
- Use NUMERIC(12, 2) for currency amounts
- NEVER use FLOAT/DOUBLE for money

**Migrations:**
- SQL files in src/main/resources/db/migration/
- Naming: V{version}__{description}.sql (e.g., V1__create_users_table.sql)

## Error Handling

### Backend
```java
// Custom exception
public class ResourceNotFoundException extends ApiException {
    public ResourceNotFoundException(String resource, Long id) {
        super(String.format("%s not found with id: %d", resource, id), 
              HttpStatus.NOT_FOUND);
    }
}

// Global exception handler with @RestControllerAdvice
@RestControllerAdvice
public class GlobalExceptionHandler {
    @ExceptionHandler(ResourceNotFoundException.class)
    public ResponseEntity<ErrorResponse> handleNotFound(ResourceNotFoundException ex) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
            .body(new ErrorResponse(HttpStatus.NOT_FOUND.value(), ex.getMessage()));
    }
}
```

### Frontend
```typescript
// API error handling with interceptors
axios.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Redirect to login or refresh token
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);
```

## API Response Format

**Success Response:**
```json
{
  "success": true,
  "message": "Tenant created successfully",
  "data": { ... }
}
```

**Error Response:**
```json
{
  "success": false,
  "message": "Resource not found with id: 123",
  "error": {
    "status": 404,
    "code": "NOT_FOUND",
    "timestamp": "2026-01-22T10:30:00Z"
  }
}
```

## Security Guidelines

- Never commit secrets (API keys, DB passwords, JWT secrets) to git
- Use environment variables with .env files (add to .gitignore)
- JWT tokens: Set expiration to 24 hours
- Passwords: Use BCrypt with minimum 10 rounds
- Role-based access: Use @PreAuthorize("hasRole('OWNER')")
- Always verify Razorpay webhook signatures before processing
- Use @Valid annotation with validation annotations
- Always use parameterized queries to prevent SQL injection

## Testing

### Backend
```java
@Test
void shouldCreateTenant() {
    // Given
    TenantDTO tenantDTO = new TenantDTO("John", "john@example.com");
    
    // When
    Tenant created = tenantService.create(tenantDTO);
    
    // Then
    assertEquals("John", created.getName());
    verify(tenantRepository, times(1)).save(any(Tenant.class));
}
```

### Frontend
```typescript
test('should render tenant name', () => {
  render(<TenantCard tenant={mockTenant} />);
  expect(screen.getByText('John Doe')).toBeInTheDocument();
});
```

## Common Dependencies

**Backend (Maven):**
- spring-boot-starter-web: REST API
- spring-boot-starter-data-jpa: Database
- spring-boot-starter-security: Security
- jjwt-api/impl/jackson (v0.12.x): JWT
- postgresql: PostgreSQL driver
- flyway-core: Database migrations
- razorpay-java (v1.4.8): Payments
- itext-core (v8.x): PDF generation

**Frontend (npm):**
- react, react-dom: React core
- react-router-dom (v7): Routing
- @tanstack/react-query: Server state
- zustand: Global state
- axios: HTTP client
- react-hook-form: Forms
- zod: Validation
- vitest, @testing-library/react: Testing
- tailwindcss: Styling

## Quick Reference

| Task | Command |
|------|----------|
| Backend build | mvn clean install |
| Backend run | mvn spring-boot:run |
| Backend test single | mvn test -Dtest=ClassName |
| Frontend dev | npm run dev |
| Frontend build | npm run build |
| Frontend test single | npm test FileName.test.tsx |
| Format all | npm run format && mvn spring-javaformat:apply |
| Type check | npx tsc --noEmit |
