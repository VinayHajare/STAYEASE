-- V2__create_properties_table.sql
-- Create properties table supporting small houses, PGs, and commercial shops

CREATE TYPE property_type AS ENUM ('SMALL_HOUSE', 'PG', 'COMMERCIAL_SHOP');

CREATE TABLE properties (
    id BIGSERIAL PRIMARY KEY,
    uuid UUID NOT NULL DEFAULT gen_random_uuid(),
    owner_id BIGINT NOT NULL,
    name VARCHAR(255) NOT NULL,
    address TEXT NOT NULL,
    city VARCHAR(100),
    state VARCHAR(100),
    zip_code VARCHAR(20),
    property_type property_type NOT NULL,
    monthly_rent NUMERIC(12, 2) NOT NULL,
    security_deposit NUMERIC(12, 2),
    total_beds INTEGER NOT NULL DEFAULT 0,
    occupied_beds INTEGER NOT NULL DEFAULT 0,
    is_available BOOLEAN NOT NULL DEFAULT true,
    amenities TEXT,
    description TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_properties_owner FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Create indexes
CREATE INDEX idx_properties_owner ON properties(owner_id);
CREATE INDEX idx_properties_type ON properties(property_type);
CREATE INDEX idx_properties_available ON properties(is_available);
CREATE INDEX idx_properties_uuid ON properties(uuid);
CREATE INDEX idx_properties_rent ON properties(monthly_rent);

-- Add comment
COMMENT ON TABLE properties IS 'Properties table supporting small houses, PG/hostels, and commercial shops';
COMMENT ON COLUMN properties.total_beds IS 'Total number of beds for PGs';
COMMENT ON COLUMN properties.occupied_beds IS 'Currently occupied beds for PGs';
COMMENT ON COLUMN properties.amenities IS 'JSON or text string of available amenities (gym, mess, wifi, etc.)';
