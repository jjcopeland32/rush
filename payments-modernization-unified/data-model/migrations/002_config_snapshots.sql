CREATE TABLE IF NOT EXISTS config_change_requests (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    merchant_id     UUID NOT NULL,
    requested_by    TEXT NOT NULL,
    payload         JSONB NOT NULL,
    status          TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    notes           TEXT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    approved_by     TEXT,
    approved_at     TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS config_change_requests_merchant_idx
    ON config_change_requests (merchant_id, status);

CREATE TABLE IF NOT EXISTS config_snapshots (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    merchant_id     UUID NOT NULL,
    source          TEXT NOT NULL,
    snapshot        JSONB NOT NULL,
    captured_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS config_snapshots_merchant_idx
    ON config_snapshots (merchant_id, captured_at DESC);
