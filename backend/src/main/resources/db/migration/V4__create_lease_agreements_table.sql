-- V4__create_lease_agreements_table.sql
-- Create lease agreements with status tracking

CREATE TYPE lease_status AS ENUM ('DRAFT', 'PENDING', 'ACTIVE', 'EXPIRED', 'TERMINATED', 'CANCELLED');

CREATE TABLE lease_agreements (
    id BIGSERIAL PRIMARY KEY,
    uuid UUID NOT NULL DEFAULT gen_random_uuid(),
    tenant_id BIGINT NOT NULL,
    property_id BIGINT NOT NULL,
    lease_status lease_status NOT NULL DEFAULT 'DRAFT',
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    monthly_rent NUMERIC(12, 2) NOT NULL,
    security_deposit NUMERIC(12, 2),
    agreement_url TEXT,
    lawyer_id BIGINT,
    is_signed BOOLEAN NOT NULL DEFAULT false,
    is_approved BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_leases_tenant FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE RESTRICT,
    CONSTRAINT fk_leases_property FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE RESTRICT,
    CONSTRAINT fk_leases_lawyer FOREIGN KEY (lawyer_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Create indexes
CREATE INDEX idx_leases_tenant ON lease_agreements(tenant_id);
CREATE INDEX idx_leases_property ON lease_agreements(property_id);
CREATE INDEX idx_leases_status ON lease_agreements(lease_status);
CREATE INDEX idx_leases_dates ON lease_agreements(start_date, end_date);
CREATE INDEX idx_leases_uuid ON lease_agreements(uuid);
CREATE INDEX idx_leases_lawyer ON lease_agreements(lawyer_id);

-- Add comment
COMMENT ON TABLE lease_agreements IS 'Lease agreements with workflow from draft to active';
COMMENT ON COLUMN lease_agreements.is_signed IS 'Indicates if tenant has signed the agreement';
COMMENT ON COLUMN lease_agreements.is_approved IS 'Indicates if lawyer has approved the agreement';
