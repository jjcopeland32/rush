CREATE TABLE IF NOT EXISTS alerts (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    alert_type      TEXT NOT NULL,
    severity        TEXT NOT NULL CHECK (severity IN ('low', 'medium', 'high')),
    message         TEXT NOT NULL,
    settlement_id   UUID REFERENCES settlements(id) ON DELETE CASCADE,
    dispute_id      UUID REFERENCES disputes(id) ON DELETE CASCADE,
    metadata        JSONB,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    resolved_at     TIMESTAMPTZ,
    resolved_by     TEXT,
    CHECK (settlement_id IS NOT NULL OR dispute_id IS NOT NULL)
);

CREATE INDEX IF NOT EXISTS alerts_settlement_idx
    ON alerts (settlement_id);

CREATE INDEX IF NOT EXISTS alerts_dispute_idx
    ON alerts (dispute_id);
