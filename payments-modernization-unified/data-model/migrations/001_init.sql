CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS raw_files (
    id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    filename         TEXT NOT NULL,
    file_type        TEXT NOT NULL CHECK (file_type IN ('settlements', 'disputes', 'config_snapshot')),
    checksum         TEXT NOT NULL,
    size_bytes       BIGINT,
    storage_bucket   TEXT NOT NULL,
    storage_key      TEXT NOT NULL,
    received_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    created_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS raw_files_checksum_key
    ON raw_files (checksum);

CREATE TABLE IF NOT EXISTS ingest_jobs (
    id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    file_id            UUID NOT NULL REFERENCES raw_files(id) ON DELETE CASCADE,
    status             TEXT NOT NULL CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
    total_records      INTEGER NOT NULL DEFAULT 0,
    processed_records  INTEGER NOT NULL DEFAULT 0,
    error_records      INTEGER NOT NULL DEFAULT 0,
    error_message      TEXT,
    started_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
    completed_at       TIMESTAMPTZ,
    created_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at         TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS ingest_jobs_file_id_idx
    ON ingest_jobs (file_id);

CREATE TABLE IF NOT EXISTS settlements (
    id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    merchant_id        UUID NOT NULL,
    business_date      DATE NOT NULL,
    batch_id           TEXT NOT NULL,
    currency           CHAR(3) NOT NULL,
    gross_amount       NUMERIC(18, 2) NOT NULL,
    fee_amount         NUMERIC(18, 2) NOT NULL,
    net_amount         NUMERIC(18, 2) NOT NULL,
    status             TEXT NOT NULL DEFAULT 'posted',
    processor_trace_id TEXT,
    processor_file_id  UUID REFERENCES raw_files(id) ON DELETE SET NULL,
    created_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (merchant_id, business_date, batch_id)
);

CREATE INDEX IF NOT EXISTS settlements_merchant_date_idx
    ON settlements (merchant_id, business_date DESC);

CREATE TABLE IF NOT EXISTS disputes (
    id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    merchant_id        UUID NOT NULL,
    case_reference     TEXT NOT NULL,
    status             TEXT NOT NULL,
    reason_code        TEXT,
    amount             NUMERIC(18, 2) NOT NULL,
    currency           CHAR(3) NOT NULL,
    opened_at          TIMESTAMPTZ,
    closed_at          TIMESTAMPTZ,
    processor_file_id  UUID REFERENCES raw_files(id) ON DELETE SET NULL,
    created_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (merchant_id, case_reference)
);

CREATE INDEX IF NOT EXISTS disputes_merchant_status_idx
    ON disputes (merchant_id, status);
