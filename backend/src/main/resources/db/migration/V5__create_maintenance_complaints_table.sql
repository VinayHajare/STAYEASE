-- V5__create_maintenance_complaints_table.sql
-- Create maintenance complaints with status tracking

CREATE TYPE complaint_status AS ENUM ('OPEN', 'IN_PROGRESS', 'RESOLVED');

CREATE TABLE maintenance_complaints (
    id BIGSERIAL PRIMARY KEY,
    uuid UUID NOT NULL DEFAULT gen_random_uuid(),
    tenant_id BIGINT NOT NULL,
    property_id BIGINT NOT NULL,
    category VARCHAR(100) NOT NULL,
    priority VARCHAR(20) NOT NULL,
    description TEXT NOT NULL,
    image_url TEXT,
    status complaint_status NOT NULL DEFAULT 'OPEN',
    resolved_at TIMESTAMPTZ,
    resolved_by BIGINT,
    resolution_notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_complaints_tenant FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE,
    CONSTRAINT fk_complaints_property FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE CASCADE,
    CONSTRAINT fk_complaints_resolved_by FOREIGN KEY (resolved_by) REFERENCES users(id) ON DELETE SET NULL
);

-- Create indexes
CREATE INDEX idx_complaints_tenant ON maintenance_complaints(tenant_id);
CREATE INDEX idx_complaints_property ON maintenance_complaints(property_id);
CREATE INDEX idx_complaints_status ON maintenance_complaints(status);
CREATE INDEX idx_complaints_priority ON maintenance_complaints(priority);
CREATE INDEX idx_complaints_category ON maintenance_complaints(category);
CREATE INDEX idx_complaints_created ON maintenance_complaints(created_at);

-- Add comment
COMMENT ON TABLE maintenance_complaints IS 'Maintenance and issue tracking with photo support';
COMMENT ON COLUMN maintenance_complaints.priority IS 'Priority levels: HIGH, MEDIUM, LOW';
COMMENT ON COLUMN maintenance_complaints.category IS 'Categories: ELECTRICAL, PLUMBING, FURNITURE, NETWORK, etc.';
