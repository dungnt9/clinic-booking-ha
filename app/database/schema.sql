CREATE TABLE IF NOT EXISTS appointments (
    id           bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    patient_name text        NOT NULL,
    scheduled_at timestamptz NOT NULL UNIQUE,
    created_at   timestamptz NOT NULL DEFAULT now()
);
