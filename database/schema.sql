CREATE TABLE IF NOT EXISTS naudotojas (
    id SERIAL PRIMARY KEY,
    vardas VARCHAR(255) NOT NULL,
    email VARCHAR(320) NOT NULL UNIQUE,
    slaptazodzio_hash TEXT NOT NULL,
    role VARCHAR(20) NOT NULL
        CHECK (role IN ('respondent', 'creator', 'admin')),
    sukurta TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS apklausa (
    id SERIAL PRIMARY KEY,
    pavadinimas VARCHAR(255) NOT NULL,
    aprasymas TEXT,
    sukurta TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    kurejas_id INTEGER NOT NULL,
    CONSTRAINT apklausa_kurejas_id_fkey
        FOREIGN KEY (kurejas_id)
        REFERENCES naudotojas(id)
        ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS klausimas (
    id SERIAL PRIMARY KEY,
    apklausa_id INTEGER NOT NULL,
    klausimo_tekstas TEXT NOT NULL,
    a_variantas VARCHAR(255) NOT NULL,
    b_variantas VARCHAR(255) NOT NULL,
    c_variantas VARCHAR(255) NOT NULL,
    d_variantas VARCHAR(255) NOT NULL,
    FOREIGN KEY (apklausa_id)
        REFERENCES apklausa(id)
        ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS atsakymas (
    id SERIAL PRIMARY KEY,
    klausimas_id INTEGER NOT NULL,
    pasirinktas_variantas INTEGER NOT NULL,
    pateikta TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    naudotojas_id INTEGER NOT NULL,
    CONSTRAINT atsakymas_naudotojas_id_fkey
        FOREIGN KEY (naudotojas_id)
        REFERENCES naudotojas(id)
        ON DELETE RESTRICT,
    FOREIGN KEY (klausimas_id)
        REFERENCES klausimas(id)
        ON DELETE CASCADE,
    CHECK (pasirinktas_variantas BETWEEN 1 AND 4)
);

CREATE TABLE IF NOT EXISTS refresh_token (
    jti UUID PRIMARY KEY,
    naudotojas_id INTEGER NOT NULL
        REFERENCES naudotojas(id)
        ON DELETE CASCADE,
    expires_at TIMESTAMPTZ NOT NULL,
    revoked_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS apklausa_kurejas_id_idx ON apklausa(kurejas_id);
CREATE INDEX IF NOT EXISTS klausimas_apklausa_id_idx ON klausimas(apklausa_id);
CREATE INDEX IF NOT EXISTS atsakymas_klausimas_id_idx ON atsakymas(klausimas_id);
CREATE INDEX IF NOT EXISTS atsakymas_naudotojas_id_idx ON atsakymas(naudotojas_id);
CREATE INDEX IF NOT EXISTS refresh_token_naudotojas_id_idx ON refresh_token(naudotojas_id);
