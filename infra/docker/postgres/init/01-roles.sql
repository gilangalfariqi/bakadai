-- PostgreSQL 17 Dual-Role Initialization for Fashion OS (FOS)
-- fos_owner: Owns schema & runs migrations (DB_CONNECTION=pgsql_owner)
-- fos_app: Runtime app role subject to FORCED Row-Level Security (DB_CONNECTION=pgsql)

DO $$
BEGIN
    IF NOT EXISTS (SELECT FROM pg_catalog.pg_roles WHERE rolname = 'fos_owner') THEN
        CREATE ROLE fos_owner LOGIN PASSWORD 'fos_owner_dev_secret' CREATEDB;
    END IF;

    IF NOT EXISTS (SELECT FROM pg_catalog.pg_roles WHERE rolname = 'fos_app') THEN
        CREATE ROLE fos_app LOGIN PASSWORD 'fos_app_dev_secret' NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOREPLICATION NOBYPASSRLS;
    END IF;
END
$$;

GRANT ALL PRIVILEGES ON DATABASE fashion_os TO fos_owner;
GRANT CONNECT ON DATABASE fashion_os TO fos_app;
GRANT USAGE ON SCHEMA public TO fos_app;

-- Default privileges for tables created by fos_owner
ALTER DEFAULT PRIVILEGES FOR ROLE fos_owner IN SCHEMA public
    GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO fos_app;

ALTER DEFAULT PRIVILEGES FOR ROLE fos_owner IN SCHEMA public
    GRANT USAGE, SELECT ON SEQUENCES TO fos_app;

-- Reusable Append-Only Ledger Trigger Function (anti-UPDATE & anti-DELETE)
CREATE OR REPLACE FUNCTION prevent_ledger_mutation()
RETURNS trigger AS $$
BEGIN
    IF current_setting('app.allow_ledger_truncate', true) = 'true' THEN
        RETURN OLD;
    END IF;
    RAISE EXCEPTION 'Table % is append-only. UPDATE and DELETE are prohibited.', TG_TABLE_NAME;
END;
$$ LANGUAGE plpgsql;
