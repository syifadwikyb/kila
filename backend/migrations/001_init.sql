CREATE TABLE vaults (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE users (
  id                   uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  vault_id             uuid NOT NULL REFERENCES vaults(id) ON DELETE CASCADE,
  email                text NOT NULL UNIQUE,
  name                 text NOT NULL,
  kdf_salt             text NOT NULL,
  auth_hash            text NOT NULL,
  wrapped_key          jsonb NOT NULL,
  recovery_hash        text NOT NULL,
  recovery_wrapped_key jsonb NOT NULL,
  created_at           timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE sessions (
  token_hash text PRIMARY KEY,
  user_id    uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at timestamptz NOT NULL
);

CREATE TABLE invites (
  invite_hash text PRIMARY KEY,
  vault_id    uuid NOT NULL REFERENCES vaults(id) ON DELETE CASCADE,
  wrapped_key jsonb NOT NULL,
  expires_at  timestamptz NOT NULL
);

-- Isi item hanya berupa teks terenkripsi; server tidak pernah melihat aslinya.
CREATE TABLE items (
  id         uuid PRIMARY KEY,
  vault_id   uuid NOT NULL REFERENCES vaults(id) ON DELETE CASCADE,
  iv         text NOT NULL,
  data       text NOT NULL,
  image_iv   text,
  image_data text,
  version    integer NOT NULL DEFAULT 1,
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX items_vault_idx ON items (vault_id);
