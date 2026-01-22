-- V6__create_payments_table.sql
-- Create payments table with Razorpay integration support

CREATE TYPE payment_status AS ENUM ('PENDING', 'PROCESSING', 'COMPLETED', 'FAILED', 'REFUNDED');

CREATE TABLE payments (
    id BIGSERIAL PRIMARY KEY,
    uuid UUID NOT NULL DEFAULT gen_random_uuid(),
    lease_agreement_id BIGINT,
    tenant_id BIGINT NOT NULL,
    payment_status payment_status NOT NULL DEFAULT 'PENDING',
    amount NUMERIC(12, 2) NOT NULL,
    currency VARCHAR(3) NOT NULL DEFAULT 'INR',
    payment_date TIMESTAMPTZ,
    due_date TIMESTAMPTZ NOT NULL,
    razorpay_order_id VARCHAR(100),
    razorpay_payment_id VARCHAR(100),
    receipt_url TEXT,
    payment_method VARCHAR(50),
    failure_reason TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_payments_lease FOREIGN KEY (lease_agreement_id) REFERENCES lease_agreements(id) ON DELETE SET NULL,
    CONSTRAINT fk_payments_tenant FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE
);

-- Create indexes
CREATE INDEX idx_payments_tenant ON payments(tenant_id);
CREATE INDEX idx_payments_lease ON payments(lease_agreement_id);
CREATE INDEX idx_payments_status ON payments(payment_status);
CREATE INDEX idx_payments_due_date ON payments(due_date);
CREATE INDEX idx_payments_payment_date ON payments(payment_date);
CREATE INDEX idx_payments_uuid ON payments(uuid);

-- Add comment
COMMENT ON TABLE payments IS 'Payment tracking with Razorpay integration';
COMMENT ON COLUMN payments.razorpay_order_id IS 'Razorpay order ID for payment processing';
COMMENT ON COLUMN payments.razorpay_payment_id IS 'Razorpay payment ID from successful transactions';
COMMENT ON COLUMN payments.amount IS 'Always in smallest currency unit (paisa for INR)';
