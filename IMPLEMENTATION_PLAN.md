# StayEase Implementation Plan

This document provides a detailed implementation roadmap for the StayEase project based on the STAYEASE.md specification.

## Project Structure Decision: Monorepo

Recommended approach: Monorepo with separate frontend/backend folders
```
stayease/
├── backend/                    # Spring Boot application
│   ├── src/main/java/com/stayease/
│   ├── src/main/resources/
│   ├── src/test/
│   ├── pom.xml
│   └── Dockerfile
├── frontend/                   # React application
│   ├── src/
│   ├── public/
│   ├── package.json
│   ├── vite.config.ts
│   └── Dockerfile
├── docker-compose.yml
└── README.md
```

**Rationale:** Easier to synchronize changes, single CI/CD pipeline, shared code if needed.

---

## Phase 1: Project Setup & Infrastructure (Week 1)

### 1.1 Backend Initialization (Spring Boot 3.x)
**Tasks:**
- [ ] Create Maven project with Spring Initializr
- [ ] Add dependencies: web, data-jpa, security, validation, PostgreSQL, Flyway
- [ ] Configure application.yml with environment variables
- [ ] Set up Lombok plugin
- [ ] Create base packages: controller, service, repository, model, config, exception, util
- [ ] Set up logging configuration (logback-spring.xml)

**Deliverables:**
- Running Spring Boot application on port 8080
- Database connection to PostgreSQL
- Basic project structure

### 1.2 Frontend Initialization (React + TypeScript + Vite)
**Tasks:**
- [ ] Create Vite project with React TypeScript template
- [ ] Configure tsconfig.json with path aliases (@/ for src/)
- [ ] Set up ESLint + Prettier configuration
- [ ] Configure Tailwind CSS
- [ ] Create base folder structure: components, pages, services, hooks, context, types, utils
- [ ] Set up React Router v7
- [ ] Create basic App.tsx with routing placeholder

**Deliverables:**
- Running Vite dev server on port 5173
- Basic routing structure
- Code formatting rules enforced

### 1.3 Database Schema Design
**Tasks:**
- [ ] Design core entities: User, Property, Tenant, LeaseAgreement
- [ ] Define relationships (One-to-Many, Many-to-Many)
- [ ] Create Flyway migrations:
  - V1__create_users_table.sql
  - V2__create_properties_table.sql
  - V3__create_tenants_table.sql
  - V4__create_lease_agreements_table.sql
- [ ] Configure indexes for common queries
- [ ] Set up foreign key constraints

**Core Tables:**
```sql
-- Users table (multi-role: OWNER, TENANT, LAWYER)
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Properties (small houses, PGs, shops)
CREATE TABLE properties (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    address TEXT NOT NULL,
    property_type VARCHAR(50) NOT NULL, -- 'SMALL_HOUSE', 'PG', 'COMMERCIAL_SHOP'
    monthly_rent NUMERIC(12, 2) NOT NULL,
    security_deposit NUMERIC(12, 2),
    is_available BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Tenants
CREATE TABLE tenants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    property_id UUID REFERENCES properties(id) ON DELETE SET NULL,
    aadhar_number VARCHAR(20),
    phone VARCHAR(20),
    occupation VARCHAR(100),
    is_verified BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

**Deliverables:**
- PostgreSQL database with core tables
- Flyway migrations ready for version control
- Foreign key relationships established

### 1.4 Docker Configuration
**Tasks:**
- [ ] Create docker-compose.yml with PostgreSQL service
- [ ] Create backend Dockerfile (multi-stage build)
- [ ] Create frontend Dockerfile (multi-stage build with nginx)
- [ ] Configure volume mounts for database persistence
- [ ] Test docker-compose up

**Deliverables:**
- Working docker-compose environment
- Backend and frontend containers buildable

---

## Phase 2: Authentication & Authorization (Week 2)

### 2.1 User Authentication System (Backend)
**Tasks:**
- [ ] Create User entity with role field (OWNER, TENANT, LAWYER)
- [ ] Implement BCrypt password hashing
- [ ] Create UserRepository extending JpaRepository
- [ ] Create UserDetailsServiceImpl for Spring Security
- [ ] Implement JwtTokenProvider (generate, validate, extract username)
- [ ] Create JwtAuthenticationFilter
- [ ] Configure SecurityConfig with JWT filter
- [ ] Create AuthController (login, register, refresh token)

**API Endpoints:**
```
POST   /api/auth/register    - Register new user
POST   /api/auth/login       - Login and receive JWT
POST   /api/auth/refresh     - Refresh expired token 		# Not implemented yet
POST   /api/auth/logout      - Logout (invalidate token) 	# Not implemented yet
GET    /api/auth/me          - Get current user info
```

**Deliverables:**
- Working JWT authentication flow
- Role-based access control (OWNER, TENANT, LAWYER)
- Login/Register endpoints functional

### 2.2 Frontend Authentication
**Tasks:**
- [ ] Create AuthContext for token management
- [ ] Create LoginForm component with validation (react-hook-form + zod)
- [ ] Create RegisterForm component
- [ ] Create ProtectedRoute wrapper component
- [ ] Configure Axios instance with JWT interceptor
- [ ] Implement auto-logout on 401 responses
- [ ] Create Auth pages: Login, Register

**Deliverables:**
- Working login/register forms
- Token stored in localStorage
- Protected routes working
- Axios automatically adds Bearer token

### 2.3 Role-Based Access Control
**Tasks:**
- [ ] Define role enums in backend
- [ ] Add @PreAuthorize annotations to controllers
- [ ] Create role-based menu in frontend
- [ ] Test OWNER, TENANT, LAWYER access

**Deliverables:**
- Owners see property management
- Tenants see their dashboard
- Lawyers see legal document approvals

---

## Phase 3: Property Management (Week 3)

### 3.1 Property CRUD Operations (Backend)
**Tasks:**
- [ ] Create Property entity with property_type enum
- [ ] Create PropertyRepository
- [ ] Create PropertyService and PropertyServiceImpl
- [ ] Implement CRUD operations: create, read, update, delete
- [ ] Add filtering: by type, by availability, by owner
- [ ] Create PropertyController with role-based endpoints
- [ ] Add input validation (@Valid)

**API Endpoints:**
```
GET    /api/properties              - Get all properties (owner's properties for OWNER)
POST   /api/properties              - Create new property (OWNER only)
GET    /api/properties/{id}         - Get property details
PUT    /api/properties/{id}         - Update property (OWNER only)
DELETE  /api/properties/{id}         - Delete property (OWNER only)
GET    /api/properties/available     - Get available properties (for TENANTS)
```

**Deliverables:**
- Full CRUD API for properties
- Owner can only manage their properties
- Tenants can browse available properties

### 3.2 Property Management UI (Frontend)
**Tasks:**
- [ ] Create PropertyCard component
- [ ] Create PropertyList page (for browsing)
- [ ] Create AddPropertyForm component (for owners)
- [ ] Create EditPropertyForm component
- [ ] Implement property image upload
- [ ] Add property filtering (by type, by rent range)
- [ ] Create Owner Dashboard with property summary

**Deliverables:**
- Property listing page
- Property add/edit forms
- Property detail page
- Owner dashboard showing all properties

### 3.3 Property Type Specific Features
**Tasks:**
- [ ] For PGs: Add bed allocation (single/occupancy type)
- [ ] For PGs: Add common facilities (gym, mess, etc.)
- [ ] For shops: Add business type field
- [ ] For hou
