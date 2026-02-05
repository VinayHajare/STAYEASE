# StayEase Implementation Plan

> **Last Updated**: 2026-02-05  
> **Based on**: STAYEASE.md Project Specification  
> **Current Status**: Phase 1-3 Infrastructure Complete, Core Modules Partial

---

## Executive Summary

This document provides a comprehensive implementation roadmap for the StayEase Rent and Tenant Management System. The project currently has a solid foundation with authentication, property management, and complete database schema implemented. This plan details the remaining work to achieve a full-featured rental management platform.

### Current State Overview

| Component | Status | Completion |
|-----------|--------|------------|
| **Backend Infrastructure** | ✅ Complete | 100% |
| **Authentication & Security** | ✅ Complete | 100% |
| **Property Management** | ✅ Complete | 100% |
| **Database Schema** | ✅ Complete | 100% |
| **Tenant Management** | ⚠️ Partial | Entities Only |
| **Lease Agreements** | ⚠️ Partial | Entities Only |
| **Maintenance System** | ⚠️ Partial | Entities Only |
| **Payment Integration** | ❌ Not Started | 0% |
| **PDF Generation** | ❌ Not Started | 0% |
| **Email/SMS Notifications** | ❌ Not Started | 0% |
| **Frontend Dashboards** | ⚠️ Partial | Auth + Properties |
| **File Upload** | ❌ Not Started | 0% |

**Overall Progress**: ~45% Complete

---

## Project Architecture

### Monorepo Structure
```
stayease/
├── backend/                    # Spring Boot 3.2.2 (JDK 17)
│   ├── src/main/java/com/stayease/
│   │   ├── controller/         # REST API controllers
│   │   ├── service/            # Business logic
│   │   ├── repository/         # JPA repositories
│   │   ├── model/
│   │   │   ├── entity/         # JPA entities
│   │   │   └── dto/            # Data transfer objects
│   │   ├── config/             # Configuration classes
│   │   ├── security/           # JWT & Security
│   │   ├── exception/          # Custom exceptions
│   │   └── util/               # Utility classes
│   ├── src/main/resources/
│   │   ├── db/migration/       # Flyway migrations (V1-V6)
│   │   ├── templates/          # Thymeleaf templates
│   │   └── application.yml
│   ├── pom.xml                 # Maven dependencies
│   └── Dockerfile
├── frontend/                   # React 18 + TypeScript + Vite
│   ├── src/
│   │   ├── components/         # Reusable UI components
│   │   ├── pages/              # Route pages
│   │   ├── services/           # API service functions
│   │   ├── hooks/              # Custom React hooks
│   │   ├── context/            # React context providers
│   │   ├── types/              # TypeScript definitions
│   │   └── utils/              # Utility functions
│   ├── package.json
│   └── Dockerfile
└── docker-compose.yml          # Docker orchestration
```

### Tech Stack Summary

**Backend:**
- Java 17, Spring Boot 3.2.2
- PostgreSQL 15, Flyway migrations
- Spring Security + JWT (jjwt 0.12.6)
- Razorpay SDK (1.4.8) for payments
- iText 9.5.0 + html2pdf 6.1.0 for PDF generation
- Thymeleaf 3.1.2 for email templates
- Lombok for boilerplate reduction

**Frontend:**
- React 18.3.1 with TypeScript 5.3
- Vite 5.0 build tool
- React Router v7 for navigation
- TanStack Query v5 for state management
- Tailwind CSS 3.4 for styling
- React Hook Form + Zod for validation
- Axios for HTTP requests
- React Toastify for notifications

---

## Phase 1: Core Backend Implementation (Week 1-2)

**Goal**: Implement complete CRUD operations for Tenant, Lease, and Maintenance modules.

### 1.1 Tenant Management System

**Current State**: Entity and repository exist, no service/controller.

**Implementation Tasks:**

#### 1.1.1 Tenant Service Layer
Create `service/TenantService.java`:
```java
@Service
@RequiredArgsConstructor
@Slf4j
public class TenantService {
    private final TenantRepository tenantRepository;
    private final UserRepository userRepository;
    private final PropertyRepository propertyRepository;
    
    // Core operations
    public TenantResponseDTO createTenant(CreateTenantRequest request);
    public TenantResponseDTO updateTenant(UUID tenantId, UpdateTenantRequest request);
    public void deleteTenant(UUID tenantId);
    public TenantResponseDTO getTenantById(UUID tenantId);
    public Page<TenantResponseDTO> getAllTenants(Pageable pageable);
    
    // Role-specific queries
    public List<TenantResponseDTO> getTenantsByOwner(Long ownerId);
    public List<TenantResponseDTO> getTenantsByProperty(UUID propertyId);
    public TenantResponseDTO getTenantByUser(UUID userId);
    
    // Verification workflow
    public TenantResponseDTO verifyTenant(UUID tenantId, VerifyTenantRequest request);
    public TenantResponseDTO assignToProperty(UUID tenantId, UUID propertyId);
}
```

#### 1.1.2 Tenant Controller
Create `controller/TenantController.java`:
- `POST /api/tenants` - Create tenant (OWNER only)
- `GET /api/tenants` - List all tenants (paginated)
- `GET /api/tenants/{id}` - Get tenant by ID
- `PUT /api/tenants/{id}` - Update tenant
- `DELETE /api/tenants/{id}` - Delete tenant
- `GET /api/tenants/owner/{ownerId}` - Get owner's tenants
- `GET /api/tenants/property/{propertyId}` - Get property tenants
- `POST /api/tenants/{id}/verify` - Verify tenant (OWNER only)
- `POST /api/tenants/{id}/assign/{propertyId}` - Assign to property

#### 1.1.3 Tenant DTOs
Create DTOs:
- `CreateTenantRequest.java` - Tenant creation payload
- `UpdateTenantRequest.java` - Tenant update payload
- `TenantResponseDTO.java` - Tenant response
- `VerifyTenantRequest.java` - Verification details

**Fields to Handle:**
- Personal: name, email, phone, aadharNumber
- Professional: occupation, workplace
- Family: familyMembers (JSON)
- Documents: aadharPhoto, profilePhoto (file URLs)
- Property: moveInDate, moveOutDate
- Status: isVerified

#### 1.1.4 File Upload Service
Create `service/FileStorageService.java`:
```java
@Service
public class FileStorageService {
    // Store files in local filesystem or cloud (AWS S3)
    public String storeFile(MultipartFile file, String directory);
    public void deleteFile(String fileUrl);
    public Resource loadFile(String fileUrl);
}
```

**Configuration:**
```yaml
# application.yml
app:
  storage:
    upload-dir: ./uploads
    max-file-size: 10MB
    allowed-types: image/jpeg,image/png,image/jpg,application/pdf
```

**Deliverables:**
- [ ] TenantService with all CRUD operations
- [ ] TenantController with REST endpoints
- [ ] File upload configuration
- [ ] Unit tests for TenantService

---

### 1.2 Lease Agreement Management

**Current State**: Entity and repository exist, no service/controller.

**Implementation Tasks:**

#### 1.2.1 Lease Service Layer
Create `service/LeaseService.java`:
```java
@Service
@RequiredArgsConstructor
public class LeaseService {
    private final LeaseAgreementRepository leaseRepository;
    private final TenantRepository tenantRepository;
    private final PropertyRepository propertyRepository;
    private final UserRepository userRepository;
    
    // CRUD operations
    public LeaseResponseDTO createLease(CreateLeaseRequest request);
    public LeaseResponseDTO updateLease(UUID leaseId, UpdateLeaseRequest request);
    public void deleteLease(UUID leaseId);
    public LeaseResponseDTO getLeaseById(UUID leaseId);
    
    // Workflow operations
    public LeaseResponseDTO submitForApproval(UUID leaseId); // DRAFT -> PENDING
    public LeaseResponseDTO approveByLawyer(UUID leaseId, Long lawyerId); // PENDING -> ACTIVE
    public LeaseResponseDTO signByTenant(UUID leaseId); // Mark as signed
    public LeaseResponseDTO terminateLease(UUID leaseId, TerminateLeaseRequest request);
    
    // Queries
    public List<LeaseResponseDTO> getLeasesByTenant(UUID tenantId);
    public List<LeaseResponseDTO> getLeasesByProperty(UUID propertyId);
    public List<LeaseResponseDTO> getLeasesByOwner(Long ownerId);
    public List<LeaseResponseDTO> getPendingLawyerApprovals(Long lawyerId);
    
    // Automated tasks
    @Scheduled(cron = "0 0 0 * * ?") // Daily at midnight
    public void checkExpiredLeases(); // ACTIVE -> EXPIRED
}
```

#### 1.2.2 Lease Controller
Create `controller/LeaseController.java`:
- `POST /api/leases` - Create lease (OWNER only)
- `GET /api/leases` - List all leases (paginated)
- `GET /api/leases/{id}` - Get lease details
- `PUT /api/leases/{id}` - Update lease
- `DELETE /api/leases/{id}` - Delete lease
- `POST /api/leases/{id}/submit` - Submit for approval
- `POST /api/leases/{id}/approve` - Lawyer approval
- `POST /api/leases/{id}/sign` - Tenant signature
- `POST /api/leases/{id}/terminate` - Terminate lease
- `GET /api/leases/lawyer/pending` - Pending approvals (LAWYER only)

#### 1.2.3 Lease Workflow States
```
DRAFT -> PENDING (Owner submits)
PENDING -> ACTIVE (Lawyer approves)
ACTIVE -> EXPIRED (End date reached or manual)
ACTIVE -> TERMINATED (Early termination)
ANY -> CANCELLED (Before activation)
```

#### 1.2.4 Lease DTOs
- `CreateLeaseRequest.java` - Lease creation
- `UpdateLeaseRequest.java` - Lease update
- `LeaseResponseDTO.java` - Lease details
- `TerminateLeaseRequest.java` - Termination details

**Fields:**
- tenantId, propertyId
- startDate, endDate
- monthlyRent, securityDeposit
- agreementUrl (PDF path)
- lawyerId (assigned lawyer)
- isSigned, isApproved
- leaseStatus

**Deliverables:**
- [ ] LeaseService with workflow logic
- [ ] LeaseController with endpoints
- [ ] Scheduled task for expiration check
- [ ] Unit tests for workflow transitions

---

### 1.3 Maintenance Complaint System

**Current State**: Entity and repository exist, no service/controller.

**Implementation Tasks:**

#### 1.3.1 Maintenance Service Layer
Create `service/MaintenanceService.java`:
```java
@Service
@RequiredArgsConstructor
public class MaintenanceService {
    private final MaintenanceComplaintRepository complaintRepository;
    private final TenantRepository tenantRepository;
    private final PropertyRepository propertyRepository;
    
    // CRUD operations
    public ComplaintResponseDTO createComplaint(CreateComplaintRequest request, UUID tenantId);
    public ComplaintResponseDTO updateComplaint(UUID complaintId, UpdateComplaintRequest request);
    public ComplaintResponseDTO getComplaintById(UUID complaintId);
    
    // Status workflow
    public ComplaintResponseDTO assignComplaint(UUID complaintId, Long assignedTo);
    public ComplaintResponseDTO startWork(UUID complaintId);
    public ComplaintResponseDTO resolveComplaint(UUID complaintId, ResolveComplaintRequest request);
    
    // Queries
    public List<ComplaintResponseDTO> getComplaintsByTenant(UUID tenantId);
    public List<ComplaintResponseDTO> getComplaintsByProperty(UUID propertyId);
    public List<ComplaintResponseDTO> getComplaintsByOwner(Long ownerId);
    public List<ComplaintResponseDTO> getComplaintsByStatus(ComplaintStatus status);
    
    // Statistics
    public ComplaintStatsDTO getComplaintStatistics(Long ownerId);
}
```

#### 1.3.2 Maintenance Controller
Create `controller/MaintenanceController.java`:
- `POST /api/complaints` - Create complaint (TENANT only)
- `GET /api/complaints` - List complaints
- `GET /api/complaints/{id}` - Get complaint details
- `PUT /api/complaints/{id}` - Update complaint
- `POST /api/complaints/{id}/assign` - Assign to staff (OWNER only)
- `POST /api/complaints/{id}/start` - Mark in-progress
- `POST /api/complaints/{id}/resolve` - Mark resolved
- `GET /api/complaints/stats` - Get statistics
- `POST /api/complaints/{id}/image` - Upload complaint image

#### 1.3.3 Complaint Categories
```java
public enum ComplaintCategory {
    ELECTRICAL,
    PLUMBING,
    FURNITURE,
    NETWORK,
    CLEANING,
    SECURITY,
    NOISE,
    APPLIANCE,
    STRUCTURAL,
    OTHER
}

public enum Priority {
    HIGH,    // Response within 24 hours
    MEDIUM,  // Response within 72 hours
    LOW      // Response within 1 week
}
```

#### 1.3.4 Complaint DTOs
- `CreateComplaintRequest.java` - Create complaint
- `UpdateComplaintRequest.java` - Update complaint
- `ComplaintResponseDTO.java` - Complaint details
- `ResolveComplaintRequest.java` - Resolution details
- `ComplaintStatsDTO.java` - Statistics

**Workflow:**
```
OPEN -> IN_PROGRESS (Owner assigns)
IN_PROGRESS -> RESOLVED (Work completed)
```

**Deliverables:**
- [ ] MaintenanceService with workflow
- [ ] MaintenanceController with endpoints
- [ ] Image upload for complaints
- [ ] Statistics aggregation

---

### 1.4 Additional Backend Enhancements

#### 1.4.1 Security Service
Create `service/SecurityService.java`:
```java
@Service
public class SecurityService {
    // SpEL expression helpers for @PreAuthorize
    public boolean isOwner(Long ownerId, Authentication authentication);
    public boolean isPropertyOwner(Long propertyId, Authentication authentication);
    public boolean isTenantOwner(UUID tenantId, Authentication authentication);
    public boolean isLeaseParty(UUID leaseId, Authentication authentication);
}
```

#### 1.4.2 Audit Logging
Create `config/AuditConfig.java`:
```java
@EntityListeners(AuditingEntityListener.class)
public abstract class AuditableEntity {
    @CreatedBy
    private String createdBy;
    
    @LastModifiedBy
    private String lastModifiedBy;
    
    @CreatedDate
    private Instant createdDate;
    
    @LastModifiedDate
    private Instant lastModifiedDate;
}
```

**Deliverables:**
- [ ] SecurityService for method-level security
- [ ] Audit logging configuration
- [ ] Updated @PreAuthorize annotations

---

## Phase 2: Payment Integration & PDF Generation (Week 3-4)

**Goal**: Implement Razorpay payment processing and PDF document generation.

### 2.1 Razorpay Payment Integration

**Current State**: Entity and repository exist, service stub needed.

#### 2.1.1 Payment Service Layer
Create `service/PaymentService.java`:
```java
@Service
@RequiredArgsConstructor
@Slf4j
public class PaymentService {
    private final PaymentRepository paymentRepository;
    private final LeaseAgreementRepository leaseRepository;
    private final TenantRepository tenantRepository;
    private final RazorpayClient razorpayClient;
    private final PdfGenerationService pdfService;
    private final EmailService emailService;
    
    // Payment creation
    public PaymentOrderDTO createPaymentOrder(CreatePaymentRequest request);
    
    // Webhook handler
    public void handlePaymentWebhook(String payload, String signature);
    
    // Payment verification
    public PaymentResponseDTO verifyPayment(String orderId, String paymentId, String signature);
    
    // Queries
    public List<PaymentResponseDTO> getPaymentsByTenant(UUID tenantId);
    public List<PaymentResponseDTO> getPaymentsByLease(UUID leaseId);
    public List<PaymentResponseDTO> getPendingPayments(Long ownerId);
    
    // Automated tasks
    @Scheduled(cron = "0 0 9 * * ?") // Daily at 9 AM
    public void sendPaymentReminders();
    
    // Receipt generation
    public Resource generateReceipt(UUID paymentId);
}
```

#### 2.1.2 Payment Controller
Create `controller/PaymentController.java`:
- `POST /api/payments/order` - Create payment order
- `POST /api/payments/verify` - Verify payment
- `GET /api/payments` - List payments
- `GET /api/payments/{id}` - Get payment details
- `GET /api/payments/{id}/receipt` - Download receipt
- `GET /api/payments/tenant/{tenantId}` - Tenant's payments
- `POST /api/payments/webhook` - Razorpay webhook

#### 2.1.3 Payment DTOs
- `CreatePaymentRequest.java` - Payment creation
- `PaymentOrderDTO.java` - Order response
- `PaymentResponseDTO.java` - Payment details
- `VerifyPaymentRequest.java` - Verification request

#### 2.1.4 Payment Workflow
```
1. Tenant requests payment -> Create Order (PENDING)
2. Tenant completes payment on Razorpay
3. Razorpay sends webhook -> Update status (PROCESSING)
4. Verify payment signature -> Update status (COMPLETED)
5. Generate receipt PDF
6. Send email notification
```

#### 2.1.5 Razorpay Configuration
```yaml
# application.yml
razorpay:
  key-id: ${RAZORPAY_KEY_ID}
  key-secret: ${RAZORPAY_KEY_SECRET}
  webhook-secret: ${RAZORPAY_WEBHOOK_SECRET}
  currency: INR
```

**Deliverables:**
- [ ] PaymentService with Razorpay integration
- [ ] PaymentController with endpoints
- [ ] Webhook handler with signature verification
- [ ] Payment reminder scheduling
- [ ] Unit tests with mocked Razorpay client

---

### 2.2 PDF Document Generation

#### 2.2.1 PDF Generation Service
Create `service/PdfGenerationService.java`:
```java
@Service
@RequiredArgsConstructor
public class PdfGenerationService {
    private final SpringTemplateEngine templateEngine;
    
    // Document types
    public Resource generateRentReceipt(Payment payment);
    public Resource generateLeaseAgreement(LeaseAgreement lease);
    public Resource generatePoliceVerificationForm(Tenant tenant);
    public Resource generateRentReport(Long ownerId, DateRange range);
    public Resource generateMaintenanceReport(Long ownerId, DateRange range);
    
    // Template processing
    private String processTemplate(String templateName, Map<String, Object> context);
    private Resource convertHtmlToPdf(String html, String filename);
}
```

#### 2.2.2 HTML Templates
Create templates in `resources/templates/pdf/`:
- `rent-receipt.html` - Rent payment receipt
- `lease-agreement.html` - Lease agreement document
- `police-verification.html` - Police verification form
- `rent-report.html` - Owner's rent report
- `maintenance-report.html` - Maintenance summary

**Template Example (rent-receipt.html):**
```html
<!DOCTYPE html>
<html xmlns:th="http://www.thymeleaf.org">
<head>
    <style>
        body { font-family: Arial, sans-serif; }
        .header { text-align: center; border-bottom: 2px solid #333; }
        .receipt-no { font-size: 14px; color: #666; }
        .amount { font-size: 24px; font-weight: bold; }
        table { width: 100%; border-collapse: collapse; }
        td { padding: 10px; border: 1px solid #ddd; }
    </style>
</head>
<body>
    <div class="header">
        <h1>RENT RECEIPT</h1>
        <p class="receipt-no">Receipt No: <span th:text="${receiptNumber}"></span></p>
    </div>
    <table>
        <tr>
            <td>Property:</td>
            <td th:text="${propertyName}"></td>
        </tr>
        <tr>
            <td>Tenant:</td>
            <td th:text="${tenantName}"></td>
        </tr>
        <tr>
            <td>Amount Paid:</td>
            <td class="amount" th:text="'₹' + ${amount}"></td>
        </tr>
        <tr>
            <td>Payment Date:</td>
            <td th:text="${paymentDate}"></td>
        </tr>
        <tr>
            <td>Payment Method:</td>
            <td th:text="${paymentMethod}"></td>
        </tr>
    </table>
    <div style="margin-top: 50px;">
        <p>Authorized Signature:</p>
        <p th:text="${ownerName}"></p>
    </div>
</body>
</html>
```

#### 2.2.3 PDF Controller
Create `controller/DocumentController.java`:
- `GET /api/documents/receipts/{paymentId}` - Download receipt
- `GET /api/documents/leases/{leaseId}` - Download agreement
- `GET /api/documents/verification/{tenantId}` - Download verification form
- `GET /api/documents/reports/rent` - Generate rent report
- `GET /api/documents/reports/maintenance` - Generate maintenance report

**Deliverables:**
- [ ] PdfGenerationService with iText integration
- [ ] Thymeleaf templates for all documents
- [ ] DocumentController with download endpoints
- [ ] PDF styling and formatting

---

### 2.3 Email & SMS Notifications

#### 2.3.1 Email Service
Create `service/EmailService.java`:
```java
@Service
@RequiredArgsConstructor
public class EmailService {
    private final JavaMailSender mailSender;
    private final SpringTemplateEngine templateEngine;
    
    // Notification types
    public void sendWelcomeEmail(User user);
    public void sendPaymentDueReminder(Tenant tenant, Payment payment);
    public void sendPaymentConfirmation(Tenant tenant, Payment payment);
    public void sendLeaseApprovalRequest(Lawyer lawyer, LeaseAgreement lease);
    public void sendLeaseApprovedNotification(Tenant tenant, LeaseAgreement lease);
    public void sendComplaintCreatedNotification(Owner owner, MaintenanceComplaint complaint);
    public void sendComplaintResolvedNotification(Tenant tenant, MaintenanceComplaint complaint);
    public void sendSecurityDepositReminder(Tenant tenant);
}
```

#### 2.3.2 Email Templates
Create templates in `resources/templates/email/`:
- `welcome.html` - Welcome email
- `payment-due.html` - Payment reminder
- `payment-confirmation.html` - Payment success
- `lease-approval-request.html` - Lawyer notification
- `lease-approved.html` - Tenant notification
- `complaint-created.html` - Owner notification
- `complaint-resolved.html` - Tenant notification
- `security-deposit-reminder.html` - Deposit reminder

#### 2.3.3 SMS Service (Optional)
Create `service/SmsService.java`:
```java
@Service
public class SmsService {
    // Integration with Twilio or other SMS provider
    public void sendSms(String phoneNumber, String message);
    public void sendPaymentReminder(String phoneNumber, BigDecimal amount, Date dueDate);
    public void sendOtp(String phoneNumber, String otp);
}
```

**Configuration:**
```yaml
# application.yml
spring:
  mail:
    host: ${SMTP_HOST:smtp.gmail.com}
    port: ${SMTP_PORT:587}
    username: ${SMTP_USERNAME}
    password: ${SMTP_PASSWORD}
    properties:
      mail.smtp.auth: true
      mail.smtp.starttls.enable: true

sms:
  enabled: ${SMS_ENABLED:false}
  provider: twilio
  account-sid: ${TWILIO_ACCOUNT_SID}
  auth-token: ${TWILIO_AUTH_TOKEN}
  from-number: ${TWILIO_FROM_NUMBER}
```

**Deliverables:**
- [ ] EmailService with all notification types
- [ ] Thymeleaf email templates
- [ ] Email scheduling for reminders
- [ ] SmsService stub (for future)

---

## Phase 3: Frontend Implementation (Week 5-6)

**Goal**: Complete frontend dashboards and integrate with backend APIs.

### 3.1 API Service Layer

#### 3.1.1 Tenant Service
Create `frontend/src/services/tenantService.ts`:
```typescript
export const tenantService = {
  getAllTenants: (params?: PaginationParams) => 
    apiClient.get<ApiResponse<PageResponse<Tenant>>>('/tenants', { params }),
  
  getTenantById: (id: string) => 
    apiClient.get<ApiResponse<Tenant>>(`/tenants/${id}`),
  
  createTenant: (data: CreateTenantRequest) => 
    apiClient.post<ApiResponse<Tenant>>('/tenants', data),
  
  updateTenant: (id: string, data: UpdateTenantRequest) => 
    apiClient.put<ApiResponse<Tenant>>(`/tenants/${id}`, data),
  
  deleteTenant: (id: string) => 
    apiClient.delete<ApiResponse<void>>(`/tenants/${id}`),
  
  verifyTenant: (id: string, data: VerifyTenantRequest) => 
    apiClient.post<ApiResponse<Tenant>>(`/tenants/${id}/verify`, data),
  
  assignToProperty: (tenantId: string, propertyId: string) => 
    apiClient.post<ApiResponse<Tenant>>(`/tenants/${tenantId}/assign/${propertyId}`),
  
  uploadDocument: (tenantId: string, file: File, type: 'aadhar' | 'profile') => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('type', type);
    return apiClient.post<ApiResponse<string>>(`/tenants/${tenantId}/upload`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  }
};
```

#### 3.1.2 Lease Service
Create `frontend/src/services/leaseService.ts`:
```typescript
export const leaseService = {
  getAllLeases: (params?: PaginationParams) => 
    apiClient.get<ApiResponse<PageResponse<Lease>>>('/leases', { params }),
  
  getLeaseById: (id: string) => 
    apiClient.get<ApiResponse<Lease>>(`/leases/${id}`),
  
  createLease: (data: CreateLeaseRequest) => 
    apiClient.post<ApiResponse<Lease>>('/leases', data),
  
  updateLease: (id: string, data: UpdateLeaseRequest) => 
    apiClient.put<ApiResponse<Lease>>(`/leases/${id}`, data),
  
  submitForApproval: (id: string) => 
    apiClient.post<ApiResponse<Lease>>(`/leases/${id}/submit`),
  
  approveLease: (id: string) => 
    apiClient.post<ApiResponse<Lease>>(`/leases/${id}/approve`),
  
  signLease: (id: string) => 
    apiClient.post<ApiResponse<Lease>>(`/leases/${id}/sign`),
  
  terminateLease: (id: string, data: TerminateLeaseRequest) => 
    apiClient.post<ApiResponse<Lease>>(`/leases/${id}/terminate`, data),
  
  downloadAgreement: (id: string) => 
    apiClient.get(`/documents/leases/${id}`, { responseType: 'blob' }),
};
```

#### 3.1.3 Maintenance Service
Create `frontend/src/services/maintenanceService.ts`:
```typescript
export const maintenanceService = {
  getAllComplaints: (params?: ComplaintSearchParams) => 
    apiClient.get<ApiResponse<PageResponse<Complaint>>>('/complaints', { params }),
  
  getComplaintById: (id: string) => 
    apiClient.get<ApiResponse<Complaint>>(`/complaints/${id}`),
  
  createComplaint: (data: CreateComplaintRequest) => 
    apiClient.post<ApiResponse<Complaint>>('/complaints', data),
  
  updateComplaint: (id: string, data: UpdateComplaintRequest) => 
    apiClient.put<ApiResponse<Complaint>>(`/complaints/${id}`, data),
  
  assignComplaint: (id: string, assignedTo: number) => 
    apiClient.post<ApiResponse<Complaint>>(`/complaints/${id}/assign`, { assignedTo }),
  
  startWork: (id: string) => 
    apiClient.post<ApiResponse<Complaint>>(`/complaints/${id}/start`),
  
  resolveComplaint: (id: string, data: ResolveComplaintRequest) => 
    apiClient.post<ApiResponse<Complaint>>(`/complaints/${id}/resolve`, data),
  
  uploadImage: (id: string, file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return apiClient.post<ApiResponse<string>>(`/complaints/${id}/image`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },
  
  getStatistics: () => 
    apiClient.get<ApiResponse<ComplaintStats>>('/complaints/stats'),
};
```

#### 3.1.4 Payment Service
Create `frontend/src/services/paymentService.ts`:
```typescript
export const paymentService = {
  createOrder: (data: CreatePaymentRequest) => 
    apiClient.post<ApiResponse<PaymentOrder>>('/payments/order', data),
  
  verifyPayment: (data: VerifyPaymentRequest) => 
    apiClient.post<ApiResponse<Payment>>('/payments/verify', data),
  
  getPayments: (params?: PaginationParams) => 
    apiClient.get<ApiResponse<PageResponse<Payment>>>('/payments', { params }),
  
  getPaymentById: (id: string) => 
    apiClient.get<ApiResponse<Payment>>(`/payments/${id}`),
  
  downloadReceipt: (id: string) => 
    apiClient.get(`/documents/receipts/${id}`, { responseType: 'blob' }),
  
  getTenantPayments: (tenantId: string) => 
    apiClient.get<ApiResponse<Payment[]>>(`/payments/tenant/${tenantId}`),
};
```

#### 3.1.5 Document Service
Create `frontend/src/services/documentService.ts`:
```typescript
export const documentService = {
  downloadReceipt: (paymentId: string) => 
    downloadFile(`/api/documents/receipts/${paymentId}`, `receipt-${paymentId}.pdf`),
  
  downloadLeaseAgreement: (leaseId: string) => 
    downloadFile(`/api/documents/leases/${leaseId}`, `lease-agreement-${leaseId}.pdf`),
  
  downloadPoliceVerification: (tenantId: string) => 
    downloadFile(`/api/documents/verification/${tenantId}`, `police-verification-${tenantId}.pdf`),
  
  generateRentReport: (params: ReportParams) => 
    downloadFile('/api/documents/reports/rent', `rent-report-${Date.now()}.pdf`, { params }),
  
  generateMaintenanceReport: (params: ReportParams) => 
    downloadFile('/api/documents/reports/maintenance', `maintenance-report-${Date.now()}.pdf`, { params }),
};

async function downloadFile(url: string, filename: string, config?: any) {
  const response = await apiClient.get(url, { ...config, responseType: 'blob' });
  const blob = new Blob([response.data], { type: 'application/pdf' });
  const link = document.createElement('a');
  link.href = window.URL.createObjectURL(blob);
  link.download = filename;
  link.click();
}
```

**Deliverables:**
- [ ] All service files with API integration
- [ ] Type definitions for all entities
- [ ] Error handling and loading states

---

### 3.2 Type Definitions

Create comprehensive type definitions in `frontend/src/types/`:

#### 3.2.1 Tenant Types
```typescript
// types/Tenant.types.ts
export interface Tenant {
  id: string;
  serialId: number;
  userId: string;
  propertyId?: string;
  name: string;
  email: string;
  phoneNumber?: string;
  aadharNumber?: string;
  occupation?: string;
  workplace?: string;
  familyMembers?: FamilyMember[];
  aadharPhotoUrl?: string;
  profilePhotoUrl?: string;
  isVerified: boolean;
  moveInDate?: string;
  moveOutDate?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTenantRequest {
  userId: string;
  propertyId?: string;
  aadharNumber?: string;
  occupation?: string;
  workplace?: string;
  familyMembers?: FamilyMember[];
  moveInDate?: string;
}

export interface UpdateTenantRequest extends Partial<CreateTenantRequest> {}

export interface VerifyTenantRequest {
  verified: boolean;
  notes?: string;
}

export interface FamilyMember {
  name: string;
  relationship: string;
  age?: number;
}
```

#### 3.2.2 Lease Types
```typescript
// types/Lease.types.ts
export interface Lease {
  id: string;
  serialId: number;
  tenantId: string;
  propertyId: string;
  tenant: Tenant;
  property: Property;
  leaseStatus: LeaseStatus;
  startDate: string;
  endDate: string;
  monthlyRent: number;
  securityDeposit: number;
  agreementUrl?: string;
  lawyerId?: number;
  isSigned: boolean;
  isApproved: boolean;
  createdAt: string;
  updatedAt: string;
}

export type LeaseStatus = 'DRAFT' | 'PENDING' | 'ACTIVE' | 'EXPIRED' | 'TERMINATED' | 'CANCELLED';

export interface CreateLeaseRequest {
  tenantId: string;
  propertyId: string;
  startDate: string;
  endDate: string;
  monthlyRent: number;
  securityDeposit?: number;
  lawyerId?: number;
}

export interface UpdateLeaseRequest extends Partial<CreateLeaseRequest> {}

export interface TerminateLeaseRequest {
  reason: string;
  terminationDate: string;
}
```

#### 3.2.3 Maintenance Types
```typescript
// types/Maintenance.types.ts
export interface Complaint {
  id: string;
  serialId: number;
  tenantId: string;
  propertyId: string;
  category: ComplaintCategory;
  priority: Priority;
  description: string;
  imageUrl?: string;
  status: ComplaintStatus;
  resolvedAt?: string;
  resolvedBy?: number;
  resolutionNotes?: string;
  createdAt: string;
  updatedAt: string;
}

export type ComplaintCategory = 
  | 'ELECTRICAL' | 'PLUMBING' | 'FURNITURE' | 'NETWORK' 
  | 'CLEANING' | 'SECURITY' | 'NOISE' | 'APPLIANCE' | 'STRUCTURAL' | 'OTHER';

export type Priority = 'HIGH' | 'MEDIUM' | 'LOW';
export type ComplaintStatus = 'OPEN' | 'IN_PROGRESS' | 'RESOLVED';

export interface CreateComplaintRequest {
  propertyId: string;
  category: ComplaintCategory;
  priority: Priority;
  description: string;
}

export interface ResolveComplaintRequest {
  resolutionNotes: string;
}

export interface ComplaintStats {
  total: number;
  open: number;
  inProgress: number;
  resolved: number;
  byCategory: Record<ComplaintCategory, number>;
  byPriority: Record<Priority, number>;
}
```

#### 3.2.4 Payment Types
```typescript
// types/Payment.types.ts
export interface Payment {
  id: string;
  serialId: number;
  leaseAgreementId?: string;
  tenantId: string;
  paymentStatus: PaymentStatus;
  amount: number;
  currency: string;
  paymentDate?: string;
  dueDate: string;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  receiptUrl?: string;
  paymentMethod?: string;
  failureReason?: string;
  createdAt: string;
  updatedAt: string;
}

export type PaymentStatus = 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED' | 'REFUNDED';

export interface CreatePaymentRequest {
  leaseAgreementId?: string;
  amount: number;
  dueDate: string;
}

export interface PaymentOrder {
  orderId: string;
  amount: number;
  currency: string;
  keyId: string;
}

export interface VerifyPaymentRequest {
  orderId: string;
  paymentId: string;
  signature: string;
}
```

**Deliverables:**
- [ ] All type definition files
- [ ] Proper typing for API responses
- [ ] Shared types where applicable

---

### 3.3 Dashboard Pages

#### 3.3.1 Owner Dashboard
Create `frontend/src/pages/OwnerDashboard.tsx`:
- Overview stats (properties, tenants, pending payments, open complaints)
- Recent activity feed
- Quick action buttons
- Charts for occupancy and revenue

**Features:**
```typescript
interface DashboardStats {
  totalProperties: number;
  totalTenants: number;
  occupancyRate: number;
  monthlyRevenue: number;
  pendingPayments: number;
  openComplaints: number;
  expiringLeases: number;
}
```

**Components:**
- StatsCard - Display key metrics
- RecentActivityList - Show recent actions
- QuickActions - Buttons for common tasks
- RevenueChart - Monthly revenue visualization
- OccupancyChart - Property occupancy rates

#### 3.3.2 Tenant Dashboard
Create `frontend/src/pages/TenantDashboard.tsx`:
- Current lease details
- Upcoming payments
- Recent complaints
- Property information

**Features:**
```typescript
interface TenantDashboardData {
  currentLease?: Lease;
  property?: Property;
  upcomingPayments: Payment[];
  recentComplaints: Complaint[];
  documents: Document[];
}
```

**Components:**
- LeaseInfoCard - Current lease summary
- PaymentDueCard - Upcoming payments
- ComplaintList - Recent complaints
- DocumentList - Accessible documents

#### 3.3.3 Lawyer Dashboard
Create `frontend/src/pages/LawyerDashboard.tsx`:
- Pending lease approvals
- Approved leases history
- Document review queue

**Features:**
```typescript
interface LawyerDashboardData {
  pendingApprovals: Lease[];
  approvedLeases: Lease[];
  totalReviewed: number;
  averageReviewTime: number;
}
```

**Components:**
- ApprovalQueue - List of pending leases
- LeaseReviewModal - Detailed lease view
- ApprovalHistory - Past approvals

#### 3.3.4 Tenant Management Page
Create `frontend/src/pages/TenantsPage.tsx`:
- List all tenants
- Add new tenant
- Edit tenant details
- Verify tenant
- View tenant documents

**Features:**
- Table with sorting and filtering
- Document upload modal
- Verification workflow
- Property assignment
- Move-in/move-out tracking

#### 3.3.5 Lease Management Page
Create `frontend/src/pages/LeasesPage.tsx`:
- List all leases
- Create new lease
- View lease details
- Submit for approval
- Download agreement

**Features:**
- Status badges for lease state
- Approval workflow actions
- Document preview
- Expiration alerts

#### 3.3.6 Maintenance Management Page
Create `frontend/src/pages/MaintenancePage.tsx`:
- List all complaints
- Create complaint (tenant)
- Update status (owner)
- Upload images
- View statistics

**Features:**
- Status-based filtering
- Priority indicators
- Image gallery
- Activity timeline
- Stats dashboard

#### 3.3.7 Payment Page
Create `frontend/src/pages/PaymentsPage.tsx`:
- List payments
- Make payment (tenant)
- View payment history
- Download receipts
- View pending payments (owner)

**Features:**
- Razorpay integration
- Payment status tracking
- Receipt downloads
- Due date alerts

**Deliverables:**
- [ ] All dashboard pages
- [ ] Role-based access control in UI
- [ ] Responsive design
- [ ] Loading and error states

---

### 3.4 Component Library

#### 3.4.1 Layout Components
Create in `frontend/src/components/layout/`:

**Sidebar.tsx**:
```typescript
interface SidebarProps {
  userRole: UserRole;
  activeItem: string;
}

// Navigation items based on role
const ownerNavItems = [
  { icon: Home, label: 'Dashboard', path: '/dashboard' },
  { icon: Building2, label: 'Properties', path: '/properties' },
  { icon: Users, label: 'Tenants', path: '/tenants' },
  { icon: FileText, label: 'Leases', path: '/leases' },
  { icon: Wrench, label: 'Maintenance', path: '/maintenance' },
  { icon: CreditCard, label: 'Payments', path: '/payments' },
  { icon: FileDown, label: 'Reports', path: '/reports' },
];

const tenantNavItems = [
  { icon: Home, label: 'Dashboard', path: '/dashboard' },
  { icon: FileText, label: 'My Lease', path: '/leases' },
  { icon: CreditCard, label: 'Payments', path: '/payments' },
  { icon: Wrench, label: 'Maintenance', path: '/maintenance' },
  { icon: FileDown, label: 'Documents', path: '/documents' },
];

const lawyerNavItems = [
  { icon: Home, label: 'Dashboard', path: '/dashboard' },
  { icon: FileText, label: 'Pending Approvals', path: '/approvals' },
  { icon: History, label: 'History', path: '/history' },
];
```

**Header.tsx**:
- User profile dropdown
- Notification bell
- Logout button

**DashboardLayout.tsx**:
- Sidebar + Header wrapper
- Main content area
- Breadcrumb navigation

#### 3.4.2 Form Components

**TenantForm.tsx**:
- Personal details section
- Document upload section
- Property assignment section
- Family members section

**LeaseForm.tsx**:
- Tenant selection
- Property selection
- Date range picker
- Rent details
- Lawyer assignment

**ComplaintForm.tsx**:
- Category selection
- Priority selection
- Description textarea
- Image upload

**PaymentForm.tsx**:
- Razorpay checkout integration
- Amount display
- Payment method selection

#### 3.4.3 Data Display Components

**DataTable.tsx**:
```typescript
interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  loading?: boolean;
  pagination?: PaginationConfig;
  sorting?: SortingConfig;
  filtering?: FilteringConfig;
  actions?: (row: T) => React.ReactNode;
}
```

**StatsCard.tsx**:
```typescript
interface StatsCardProps {
  title: string;
  value: number | string;
  icon: React.ReactNode;
  trend?: number;
  color: 'blue' | 'green' | 'red' | 'yellow';
}
```

**StatusBadge.tsx**:
```typescript
interface StatusBadgeProps {
  status: string;
  type: 'lease' | 'complaint' | 'payment';
}
```

#### 3.4.4 Modal Components

**ConfirmModal.tsx** - For delete confirmations
**FormModal.tsx** - For create/edit forms
**PreviewModal.tsx** - For document previews
**ImageModal.tsx** - For image galleries

**Deliverables:**
- [ ] All layout components
- [ ] Reusable form components
- [ ] Data display components
- [ ] Modal system

---

### 3.5 File Upload Components

#### 3.5.1 FileUpload Component
Create `frontend/src/components/FileUpload.tsx`:
```typescript
interface FileUploadProps {
  accept?: string;
  maxSize?: number; // in MB
  onUpload: (file: File) => Promise<void>;
  previewUrl?: string;
  label: string;
}

// Features:
// - Drag and drop
// - File validation
// - Upload progress
// - Image preview
// - Error handling
```

#### 3.5.2 ImageGallery Component
Create `frontend/src/components/ImageGallery.tsx`:
```typescript
interface ImageGalleryProps {
  images: string[];
  onDelete?: (index: number) => void;
  readonly?: boolean;
}
```

**Deliverables:**
- [ ] FileUpload component
- [ ] ImageGallery component
- [ ] Integration with backend upload API

---

### 3.6 Payment Integration (Frontend)

#### 3.6.1 Razorpay Integration
Create `frontend/src/lib/razorpay.ts`:
```typescript
import { loadScript } from './utils';

export const initializeRazorpay = async () => {
  const res = await loadScript('https://checkout.razorpay.com/v1/checkout.js');
  if (!res) {
    throw new Error('Razorpay SDK failed to load');
  }
  return window.Razorpay;
};

export const createPayment = async (orderData: PaymentOrder) => {
  const Razorpay = await initializeRazorpay();
  
  return new Promise((resolve, reject) => {
    const options = {
      key: orderData.keyId,
      amount: orderData.amount,
      currency: orderData.currency,
      name: 'StayEase',
      description: 'Rent Payment',
      order_id: orderData.orderId,
      handler: (response: RazorpayResponse) => {
        resolve(response);
      },
      prefill: {
        name: user.name,
        email: user.email,
      },
      theme: {
        color: '#3B82F6',
      },
    };
    
    const rzp = new Razorpay(options);
    rzp.on('payment.failed', (response: any) => {
      reject(response.error);
    });
    rzp.open();
  });
};
```

#### 3.6.2 Payment Button Component
Create `frontend/src/components/PaymentButton.tsx`:
```typescript
interface PaymentButtonProps {
  amount: number;
  leaseId?: string;
  onSuccess: () => void;
  onError: (error: any) => void;
}
```

**Deliverables:**
- [ ] Razorpay integration script
- [ ] Payment button component
- [ ] Payment success/error handling

---

### 3.7 Update App.tsx

Update routing with new pages:
```typescript
function App() {
  return (
    <AuthProvider>
      <Routes>
        {/* Public Routes */}
        <Route element={<PublicRoute />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>
        
        {/* Protected Routes */}
        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/properties" element={<PropertiesPage />} />
            <Route path="/tenants" element={<TenantsPage />} />
            <Route path="/leases" element={<LeasesPage />} />
            <Route path="/maintenance" element={<MaintenancePage />} />
            <Route path="/payments" element={<PaymentsPage />} />
            <Route path="/reports" element={<ReportsPage />} />
            <Route path="/documents" element={<DocumentsPage />} />
            <Route path="/approvals" element={<LawyerApprovalPage />} />
          </Route>
        </Route>
        
        <Route path="/" element={<LandingPage />} />
      </Routes>
    </AuthProvider>
  );
}
```

**Deliverables:**
- [ ] Updated App.tsx with all routes
- [ ] Role-based route guards
- [ ] Dashboard layout wrapper

---

## Phase 4: Testing, Documentation & Deployment (Week 7)

### 4.1 Backend Testing

#### 4.1.1 Unit Tests
Create test classes for all services:
- `AuthServiceTest.java`
- `PropertyServiceTest.java`
- `TenantServiceTest.java`
- `LeaseServiceTest.java`
- `MaintenanceServiceTest.java`
- `PaymentServiceTest.java`

**Test Coverage Targets:**
- Service layer: 80%+ coverage
- Controller layer: 70%+ coverage
- Repository layer: 60%+ coverage

#### 4.1.2 Integration Tests
Create integration tests:
- `AuthControllerIntegrationTest.java`
- `PropertyControllerIntegrationTest.java`
- `PaymentIntegrationTest.java`

#### 4.1.3 Test Configuration
```java
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
public class BaseIntegrationTest {
    @Container
    static PostgreSQLContainer<?> postgres = new PostgreSQLContainer<>("postgres:15");
    
    // Test utilities and helpers
}
```

**Deliverables:**
- [ ] Unit tests for all services
- [ ] Integration tests for controllers
- [ ] Test coverage reports

---

### 4.2 Frontend Testing

#### 4.2.1 Component Tests
Create test files:
- `LoginForm.test.tsx`
- `PropertyList.test.tsx`
- `TenantForm.test.tsx`
- `PaymentButton.test.tsx`

#### 4.2.2 Integration Tests
Create test files:
- `auth-flow.test.tsx`
- `property-management.test.tsx`
- `payment-flow.test.tsx`

#### 4.2.3 E2E Tests (Optional)
Using Playwright:
- `auth.spec.ts`
- `property.spec.ts`
- `payment.spec.ts`

**Deliverables:**
- [ ] Component tests
- [ ] Integration tests
- [ ] E2E test suite

---

### 4.3 API Documentation

#### 4.3.1 OpenAPI/Swagger
Add SpringDoc OpenAPI:
```xml
<dependency>
    <groupId>org.springdoc</groupId>
    <artifactId>springdoc-openapi-starter-webmvc-ui</artifactId>
    <version>2.3.0</version>
</dependency>
```

Configure in `application.yml`:
```yaml
springdoc:
  api-docs:
    path: /api-docs
  swagger-ui:
    path: /swagger-ui.html
    operationsSorter: method
```

**Annotations:**
Add to controllers:
```java
@Tag(name = "Property Management", description = "APIs for managing properties")
@Operation(summary = "Create a new property", description = "Create a new property for the authenticated owner")
@ApiResponse(responseCode = "201", description = "Property created successfully")
@ApiResponse(responseCode = "400", description = "Invalid input")
```

**Deliverables:**
- [ ] OpenAPI configuration
- [ ] Controller annotations
- [ ] Swagger UI accessible at /swagger-ui.html

---

### 4.4 User Documentation

Create documentation files:

#### 4.4.1 API Documentation (`docs/API.md`)
- Authentication endpoints
- Property endpoints
- Tenant endpoints
- Lease endpoints
- Maintenance endpoints
- Payment endpoints
- Document endpoints

#### 4.4.2 User Guide (`docs/USER_GUIDE.md`)
- Getting started
- Owner workflows
- Tenant workflows
- Lawyer workflows
- FAQ

#### 4.4.3 Deployment Guide (`docs/DEPLOYMENT.md`)
- Prerequisites
- Environment setup
- Database setup
- Backend deployment
- Frontend deployment
- Docker deployment
- Cloud deployment (AWS/Railway/Render)

**Deliverables:**
- [ ] API documentation
- [ ] User guide
- [ ] Deployment guide

---

### 4.5 Environment Configuration

#### 4.5.1 Environment Files
Create `backend/.env.example`:
```env
# Database
DATABASE_URL=jdbc:postgresql://localhost:5432/stayease
DATABASE_USERNAME=postgres
DATABASE_PASSWORD=postgres

# JWT
JWT_SECRET=your-secret-key-here-min-256-bits
JWT_EXPIRATION_MS=86400000

# Razorpay
RAZORPAY_KEY_ID=rzp_test_xxxxx
RAZORPAY_KEY_SECRET=your-secret
RAZORPAY_WEBHOOK_SECRET=webhook-secret

# Email
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USERNAME=your-email@gmail.com
SMTP_PASSWORD=your-app-password

# File Storage
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=10MB
```

Create `frontend/.env.example`:
```env
VITE_API_BASE_URL=http://localhost:8080/api
VITE_RAZORPAY_KEY_ID=rzp_test_xxxxx
```

#### 4.5.2 Production Configuration
Create `application-prod.yml`:
```yaml
spring:
  datasource:
    url: ${DATABASE_URL}
    username: ${DATABASE_USERNAME}
    password: ${DATABASE_PASSWORD}
  
  jpa:
    hibernate:
      ddl-auto: validate
    show-sql: false
  
  servlet:
    multipart:
      max-file-size: 10MB
      max-request-size: 10MB

server:
  port: ${PORT:8080}
```

**Deliverables:**
- [ ] Environment file templates
- [ ] Production configuration
- [ ] Security best practices documented

---

### 4.6 Deployment Preparation

#### 4.6.1 Docker Optimization
Update `backend/Dockerfile`:
```dockerfile
# Build stage
FROM eclipse-temurin:17-jdk-alpine AS build
WORKDIR /app
COPY pom.xml .
COPY src ./src
RUN ./mvnw clean package -DskipTests

# Runtime stage
FROM eclipse-temurin:17-jre-alpine
WORKDIR /app
COPY --from=build /app/target/*.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
```

Update `frontend/Dockerfile`:
```dockerfile
# Build stage
FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Runtime stage
FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

#### 4.6.2 CI/CD Pipeline (Optional)
Create `.github/workflows/deploy.yml`:
```yaml
name: Deploy

on:
  push:
    branches: [ main ]

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Set up JDK 17
        uses: actions/setup-java@v3
        with:
          java-version: '17'
          distribution: 'temurin'
      
      - name: Build Backend
        run: cd backend && ./mvnw clean package -DskipTests
      
      - name: Set up Node
        uses: actions/setup-node@v3
        with:
          node-version: '20'
      
      - name: Build Frontend
        run: cd frontend && npm ci && npm run build
      
      - name: Deploy to Production
        # Add deployment steps
```

**Deliverables:**
- [ ] Optimized Dockerfiles
- [ ] Docker Compose for production
- [ ] CI/CD pipeline configuration

---

## Implementation Timeline

| Phase | Duration | Key Deliverables |
|-------|----------|------------------|
| **Phase 1** | Week 1-2 | Tenant, Lease, Maintenance backends |
| **Phase 2** | Week 3-4 | Payments, PDF generation, Emails |
| **Phase 3** | Week 5-6 | Frontend dashboards and integrations |
| **Phase 4** | Week 7 | Testing, docs, deployment |

**Total Estimated Duration**: 7 weeks

---

## Risk Assessment

| Risk | Impact | Mitigation |
|------|--------|------------|
| Razorpay integration complexity | High | Start early, use test mode extensively |
| PDF generation performance | Medium | Implement caching, async generation |
| File storage scalability | Medium | Design for S3 migration path |
| Email deliverability | Medium | Use transactional email service |
| Frontend build size | Low | Implement code splitting |

---

## Success Criteria

### Functional Requirements
- [ ] All user roles can authenticate and access role-specific features
- [ ] Owners can manage properties, tenants, leases, and maintenance
- [ ] Tenants can view lease, make payments, and file complaints
- [ ] Lawyers can review and approve lease agreements
- [ ] Payments are processed through Razorpay
- [ ] PDF documents can be generated and downloaded
- [ ] Email notifications are sent for key events

### Non-Functional Requirements
- [ ] API response time < 500ms for 95% of requests
- [ ] Frontend page load time < 3 seconds
- [ ] 99% uptime for production deployment
- [ ] Test coverage > 70% for backend, > 60% for frontend
- [ ] All security best practices implemented (OWASP Top 10)

---

## Next Steps

1. **Start with Phase 1.1** - Implement Tenant Management
2. **Parallel work**: Frontend types and services can be developed alongside backend
3. **Daily standups**: Review progress and blockers
4. **Weekly demos**: Show working features
5. **Code reviews**: All code must be reviewed before merging

---

**Document Version**: 1.0  
**Last Updated**: 2026-02-05  
**Author**: AI Planning Assistant  
**Review Status**: Draft - Ready for Review
