-- V3__create_tenants_table.sql
-- Create tenants table with link to users and properties

CREATE TABLE tenants (
    id BIGSERIAL PRIMARY KEY,
    uuid UUID NOT NULL DEFAULT gen_random_uuid(),
    user_id BIGINT NOT NULL,
    property_id BIGINT,
    aadhar_number VARCHAR(20),
    phone_number VARCHAR(20),
    occupation VARCHAR(100),
    workplace VARCHAR(255),
    family_members TEXT,
    aadhar_photo_url TEXT,
    profile_photo_url TEXT,
    is_verified BOOLEAN NOT NULL DEFAULT false,
    move_in_date TIMESTAMPTZ,
    move_out_date TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_tenants_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_tenants_property FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE SET NULL
);

-- Create indexes
CREATE INDEX idx_tenants_user ON tenants(user_id);
CREATE INDEX idx_tenants_property ON tenants(property_id);
CREATE INDEX idx_tenants_uuid ON tenants(uuid);
CREATE INDEX idx_tenants_verified ON tenants(is_verified);

-- Add comment
COMMENT ON TABLE tenants IS 'Tenants with user profile and property assignment';
COMMENT ON COLUMN tenants.family_members IS 'JSON or text string with family member details';
