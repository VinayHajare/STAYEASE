-- V2__create_properties_table.sql
-- Create properties table with all required fields and enums

-- Create property_type enum with all possible values
CREATE TYPE property_type AS ENUM ('APARTMENT', 'HOUSE', 'COMMERCIAL', 'PG', 'HOSTEL');

-- Create property_status enum for future use
CREATE TYPE property_status AS ENUM ('AVAILABLE', 'OCCUPIED', 'MAINTENANCE', 'UNAVAILABLE');

CREATE TABLE properties (
    id BIGSERIAL PRIMARY KEY,
    uuid UUID NOT NULL DEFAULT gen_random_uuid(),
    owner_id BIGINT NOT NULL,
    name VARCHAR(255) NOT NULL,
    address TEXT NOT NULL,
    city VARCHAR(100),
    state VARCHAR(100),
    postal_code VARCHAR(20),
    property_type property_type NOT NULL,
    property_status property_status NOT NULL DEFAULT 'AVAILABLE',
    monthly_rent NUMERIC(12, 2) NOT NULL,
    security_deposit NUMERIC(12, 2),
    bedrooms INTEGER NOT NULL DEFAULT 0,
    occupied_beds INTEGER NOT NULL DEFAULT 0,
    is_available BOOLEAN NOT NULL DEFAULT true,
    bathrooms INTEGER DEFAULT 1,
    area NUMERIC(12, 2) DEFAULT 500.00,
    area_unit VARCHAR(20) DEFAULT 'SQ_FT',
    floor_number VARCHAR(10),
    total_floors VARCHAR(10),
    facing_direction VARCHAR(20),
    age_of_property INTEGER,
    parking_available VARCHAR(10) DEFAULT 'YES',
    furnishing_status VARCHAR(50) DEFAULT 'UNFURNISHED',
    preferred_tenants VARCHAR(50) DEFAULT 'ANY',
    pets_allowed BOOLEAN DEFAULT false,
    non_vegetarian_allowed BOOLEAN DEFAULT true,
    amenities TEXT,
    description TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_properties_owner FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT properties_property_type_check CHECK (property_type IN ('APARTMENT', 'HOUSE', 'COMMERCIAL', 'PG', 'HOSTEL')),
    CONSTRAINT properties_property_status_check CHECK (property_status IN ('AVAILABLE', 'OCCUPIED', 'MAINTENANCE', 'UNAVAILABLE')),
    CONSTRAINT properties_bedrooms_check CHECK (bedrooms >= 0),
    CONSTRAINT properties_bathrooms_check CHECK (bathrooms >= 0),
    CONSTRAINT properties_area_check CHECK (area > 0)
);

-- Create indexes
CREATE INDEX idx_properties_owner ON properties(owner_id);
CREATE INDEX idx_properties_property_type ON properties(property_type);
CREATE INDEX idx_properties_property_status ON properties(property_status);
CREATE INDEX idx_properties_bedrooms ON properties(bedrooms);
CREATE INDEX idx_properties_monthly_rent ON properties(monthly_rent);
CREATE INDEX idx_properties_city ON properties(city);
CREATE INDEX idx_properties_uuid ON properties(uuid);

-- Add comments for clarity
COMMENT ON TABLE properties IS 'Enhanced properties table with complete property details';
COMMENT ON COLUMN properties.property_type IS 'Type of property: APARTMENT, HOUSE, COMMERCIAL, PG, HOSTEL';
COMMENT ON COLUMN properties.property_status IS 'Current status: AVAILABLE, OCCUPIED, MAINTENANCE, UNAVAILABLE';
COMMENT ON COLUMN properties.bedrooms IS 'Number of bedrooms (updated from total_beds)';
COMMENT ON COLUMN properties.bathrooms IS 'Number of bathrooms';
COMMENT ON COLUMN properties.area IS 'Property area in specified units';
COMMENT ON COLUMN properties.area_unit IS 'Unit of area measurement: SQ_FT, SQ_M, SQ_YARDS';
COMMENT ON COLUMN properties.postal_code IS 'Postal code for property location (renamed from zip_code)';
COMMENT ON COLUMN properties.amenities IS 'JSON or text string of available amenities (gym, mess, wifi, etc.)';
