BEGIN;

CREATE TABLE IF NOT EXISTS naudotojas (
    id SERIAL PRIMARY KEY,
    vardas VARCHAR(255) NOT NULL,
    email VARCHAR(320) NOT NULL UNIQUE,
    slaptazodzio_hash TEXT NOT NULL,
    role VARCHAR(20) NOT NULL,
    sukurta TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE naudotojas
    ADD COLUMN IF NOT EXISTS role VARCHAR(20);

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM pg_constraint
        WHERE conname = 'naudotojas_role_check'
          AND conrelid = 'public.naudotojas'::regclass
    ) THEN
        ALTER TABLE naudotojas
            ADD CONSTRAINT naudotojas_role_check
            CHECK (role IN ('respondent', 'creator', 'admin'));
    END IF;
END $$;

INSERT INTO naudotojas (vardas, email, slaptazodzio_hash, role)
SELECT 'Demo kūrėjas 1', 'creator1@example.com',
       current_setting('app.demo_creator_hash', true), 'creator'
WHERE current_setting('app.demo_creator_hash', true) IS NOT NULL
ON CONFLICT (email) DO NOTHING;

INSERT INTO naudotojas (vardas, email, slaptazodzio_hash, role)
SELECT 'Demo respondentas 1', 'respondent1@example.com',
       current_setting('app.demo_respondent_hash', true), 'respondent'
WHERE current_setting('app.demo_respondent_hash', true) IS NOT NULL
ON CONFLICT (email) DO NOTHING;

INSERT INTO naudotojas (vardas, email, slaptazodzio_hash, role)
SELECT 'Demo respondentas 2', 'respondent2@example.com',
       current_setting('app.demo_respondent_2_hash', true), 'respondent'
WHERE current_setting('app.demo_respondent_2_hash', true) IS NOT NULL
ON CONFLICT (email) DO NOTHING;

INSERT INTO naudotojas (vardas, email, slaptazodzio_hash, role)
SELECT 'Demo respondentas 3', 'respondent3@example.com',
       current_setting('app.demo_respondent_3_hash', true), 'respondent'
WHERE current_setting('app.demo_respondent_3_hash', true) IS NOT NULL
ON CONFLICT (email) DO NOTHING;

INSERT INTO naudotojas (vardas, email, slaptazodzio_hash, role)
SELECT 'Demo administratorius', 'admin@example.com',
       current_setting('app.demo_admin_hash', true), 'admin'
WHERE current_setting('app.demo_admin_hash', true) IS NOT NULL
ON CONFLICT (email) DO NOTHING;

ALTER TABLE apklausa
    ADD COLUMN IF NOT EXISTS kurejas_id INTEGER;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM pg_constraint
        WHERE conname = 'apklausa_kurejas_id_fkey'
          AND conrelid = 'public.apklausa'::regclass
    ) THEN
        ALTER TABLE apklausa
            ADD CONSTRAINT apklausa_kurejas_id_fkey
            FOREIGN KEY (kurejas_id)
            REFERENCES naudotojas(id)
            ON DELETE RESTRICT;
    END IF;
END $$;

UPDATE apklausa
SET kurejas_id = (
    SELECT id FROM naudotojas WHERE email = 'creator1@example.com'
)
WHERE kurejas_id IS NULL;

ALTER TABLE apklausa
    ALTER COLUMN kurejas_id SET NOT NULL;

ALTER TABLE atsakymas
    ADD COLUMN IF NOT EXISTS naudotojas_id INTEGER;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM pg_constraint
        WHERE conname = 'atsakymas_naudotojas_id_fkey'
          AND conrelid = 'public.atsakymas'::regclass
    ) THEN
        ALTER TABLE atsakymas
            ADD CONSTRAINT atsakymas_naudotojas_id_fkey
            FOREIGN KEY (naudotojas_id)
            REFERENCES naudotojas(id)
            ON DELETE RESTRICT;
    END IF;
END $$;

UPDATE atsakymas
SET naudotojas_id = (
    SELECT id FROM naudotojas WHERE email = 'respondent1@example.com'
)
WHERE naudotojas_id IS NULL;

ALTER TABLE atsakymas
    ALTER COLUMN naudotojas_id SET NOT NULL;

CREATE TABLE IF NOT EXISTS refresh_token (
    jti UUID PRIMARY KEY,
    naudotojas_id INTEGER NOT NULL
        REFERENCES naudotojas(id)
        ON DELETE CASCADE,
    expires_at TIMESTAMPTZ NOT NULL,
    revoked_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS apklausa_kurejas_id_idx
    ON apklausa(kurejas_id);
CREATE INDEX IF NOT EXISTS atsakymas_naudotojas_id_idx
    ON atsakymas(naudotojas_id);
CREATE INDEX IF NOT EXISTS refresh_token_naudotojas_id_idx
    ON refresh_token(naudotojas_id);

COMMIT;
