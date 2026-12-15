-- Tabel versi lama (users, items, dst.) sengaja tidak dihapus.
CREATE TABLE categories (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name       text NOT NULL,          -- terenkripsi
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE records (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id uuid REFERENCES categories(id) ON DELETE SET NULL,
  data        text NOT NULL,         -- nama, bank, nomor, berlaku sampai (terenkripsi)
  image       text,                  -- foto (terenkripsi)
  updated_at  timestamptz NOT NULL DEFAULT now()
);

-- Satu baris pengaturan aplikasi.
CREATE TABLE app_state (
  id                  boolean PRIMARY KEY DEFAULT true CHECK (id),
  seeded              boolean NOT NULL DEFAULT false,
  pin_hash            text,
  pin_attempts        integer NOT NULL DEFAULT 0,
  pin_locked_until    timestamptz,
  access_attempts     integer NOT NULL DEFAULT 0,
  access_locked_until timestamptz
);
INSERT INTO app_state DEFAULT VALUES;

CREATE TABLE unlock_sessions (
  token_hash text PRIMARY KEY,
  expires_at timestamptz NOT NULL
);
