# Database Migrations - Flyway Patterns

**Pattern**: PostgreSQL with native enum types

## STRUCTURE
```
migration/
├── V1__create_users_table.sql
├── V2__create_properties_table.sql
├── V3__create_tenants_table.sql
├── V4__create_lease_agreements_table.sql
├── V5__create_maintenance_complaints_table.sql
└── V6__create_payments_table.sql
```

## MIGRATION PATTERNS

### Standard Template
```sql
-- V{N}__description.sql
-- One-line purpose comment

CREATE TYPE {entity}_type AS ENUM ('VALUE1', 'VALUE2');

CREATE TABLE {entities} (
    id BIGSERIAL PRIMARY KEY,
    uuid UUID NOT NULL DEFAULT gen_random_uuid(),
    -- columns...
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_{entity} FOREIGN KEY (...) REFERENCES ...
);

CREATE INDEX idx_{table}_{column} ON {table}(column);
```

### Naming
- Files: `V{version}__{description}.sql`
- Enums: `CREATE TYPE {table}_status AS ENUM (...)`
- Tables: plural snake_case
- Indexes: `idx_{table}_{column}`

### Columns
- Primary: `id BIGSERIAL PRIMARY KEY`, `uuid UUID DEFAULT gen_random_uuid()`
- Timestamps: `created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()`
- Booleans: `is_active BOOLEAN NOT NULL DEFAULT true`
- FKs: `{table}_id BIGINT NOT NULL REFERENCES {tables}(id)`
- Financial: `{column} NUMERIC(12, 2)`

### Enums vs Strings
- **Use CREATE TYPE**: Status fields with finite values
- **Use VARCHAR**: Open-ended text (categories, priorities)

## ANTI-PATTERNS (THIS PROJECT)
- Don't use `TIMESTAMP` (use `TIMESTAMPTZ`)
- Don't use `FLOAT` for money (use `NUMERIC(12, 2)`)
- Don't skip `ON DELETE` clauses
- Don't forget indexes on FKs

## NOTES
- Enum types created before tables using them
- All tables have `created_at`, `updated_at` with `TIMESTAMPTZ`
- UUID generation: `gen_random_uuid()` (PostgreSQL native)
