DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'disputes_status_check'
      AND conrelid = 'disputes'::regclass
  ) THEN
    ALTER TABLE disputes
      ADD CONSTRAINT disputes_status_check
      CHECK (status IN ('open', 'under_review', 'won', 'lost', 'written_off'));
  END IF;
END
$$;
