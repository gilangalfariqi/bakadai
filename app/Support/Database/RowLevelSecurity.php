<?php

declare(strict_types=1);

namespace App\Support\Database;

use Illuminate\Support\Facades\DB;

final class RowLevelSecurity
{
    public static function enableTenantPolicy(string $table, ?string $connection = null): void
    {
        $db = DB::connection($connection);

        if ($db->getDriverName() !== 'pgsql') {
            return;
        }

        $safeTable = self::sanitizeIdentifier($table);
        $policyName = "tenant_isolation_{$safeTable}";

        $db->unprepared("ALTER TABLE {$safeTable} ENABLE ROW LEVEL SECURITY;");
        $db->unprepared("ALTER TABLE {$safeTable} FORCE ROW LEVEL SECURITY;");
        $db->unprepared("DROP POLICY IF EXISTS {$policyName} ON {$safeTable};");
        $db->unprepared(<<<SQL
            CREATE POLICY {$policyName} ON {$safeTable}
            USING (
                current_setting('app.rls_bypass', true) = 'true'
                OR organization_id::text = NULLIF(current_setting('app.organization_id', true), '')
            )
            WITH CHECK (
                current_setting('app.rls_bypass', true) = 'true'
                OR organization_id::text = NULLIF(current_setting('app.organization_id', true), '')
            );
        SQL);
    }

    public static function enableAppendOnlyTrigger(string $table, ?string $connection = null): void
    {
        $db = DB::connection($connection);

        if ($db->getDriverName() !== 'pgsql') {
            return;
        }

        $safeTable = self::sanitizeIdentifier($table);
        $triggerName = "trg_{$safeTable}_immutable";

        $db->unprepared(<<<'SQL'
            CREATE OR REPLACE FUNCTION prevent_ledger_mutation()
            RETURNS trigger AS $$
            BEGIN
                IF current_setting('app.allow_ledger_truncate', true) = 'true' THEN
                    RETURN OLD;
                END IF;
                RAISE EXCEPTION 'Table % is append-only. UPDATE and DELETE are prohibited.', TG_TABLE_NAME;
            END;
            $$ LANGUAGE plpgsql;
        SQL);

        $db->unprepared("DROP TRIGGER IF EXISTS {$triggerName} ON {$safeTable};");
        $db->unprepared(<<<SQL
            CREATE TRIGGER {$triggerName}
            BEFORE UPDATE OR DELETE ON {$safeTable}
            FOR EACH ROW EXECUTE FUNCTION prevent_ledger_mutation();
        SQL);
    }

    public static function disable(string $table, ?string $connection = null): void
    {
        $db = DB::connection($connection);

        if ($db->getDriverName() !== 'pgsql') {
            return;
        }

        $safeTable = self::sanitizeIdentifier($table);
        $policyName = "tenant_isolation_{$safeTable}";

        $db->unprepared("DROP POLICY IF EXISTS {$policyName} ON {$safeTable};");
        $db->unprepared("ALTER TABLE {$safeTable} NO FORCE ROW LEVEL SECURITY;");
        $db->unprepared("ALTER TABLE {$safeTable} DISABLE ROW LEVEL SECURITY;");
    }

    private static function sanitizeIdentifier(string $identifier): string
    {
        if (! preg_match('/^[a-zA-Z_][a-zA-Z0-9_]*$/', $identifier)) {
            throw new \InvalidArgumentException("Invalid SQL identifier: {$identifier}");
        }

        return $identifier;
    }
}
