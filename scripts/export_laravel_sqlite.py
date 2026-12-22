#!/usr/bin/env python3
"""Export compatible ASIS app data from Laravel SQLite into guarded PostgreSQL SQL."""

from __future__ import annotations

import argparse
import os
import re
import sqlite3
import sys
from pathlib import Path


TABLE_ORDER = [
    "sekolah",
    "users",
    "tahun_ajaran",
    "semester",
    "kelas",
    "rombel",
    "mata_pelajaran",
    "siswa",
    "orang_tua",
    "relasi_orang_tua_siswa",
    "siswa_rombel",
    "guru",
    "penugasan_guru",
    "wali_kelas",
    "jadwal_pelajaran",
    "penilaian",
    "presensi_siswa",
    "pengajuan_izin",
    "jenis_tagihan",
    "tagihan",
    "pembayaran",
    "aktivitas_log",
]

ROLE_NAMES = {
    "platform_admin",
    "admin_sekolah",
    "kepala_sekolah",
    "tata_usaha",
    "bendahara",
    "guru",
    "wali_kelas",
    "siswa",
    "orang_tua",
}


def quote_identifier(value: str) -> str:
    return '"' + value.replace('"', '""') + '"'


def quote_value(value: object) -> str:
    if value is None:
        return "NULL"
    if isinstance(value, bool):
        return "TRUE" if value else "FALSE"
    if isinstance(value, (int, float)):
        return str(value)
    return "'" + str(value).replace("'", "''") + "'"


def target_columns(migration: str) -> dict[str, dict[str, str]]:
    tables: dict[str, dict[str, str]] = {}
    for match in re.finditer(r'CREATE TABLE "([^"]+)" \((.*?)\n\);', migration, re.S):
        name, body = match.groups()
        columns: dict[str, str] = {}
        for line in body.splitlines():
            column = re.match(r'\s+"([^"]+)"\s+(.+?)(?:,)?$', line)
            if column:
                columns[column.group(1)] = column.group(2).rstrip(",")
        tables[name] = columns
    return tables


def role_by_user(connection: sqlite3.Connection) -> dict[int, str]:
    rows = connection.execute(
        """SELECT m.model_id, r.name
           FROM model_has_roles AS m
           JOIN roles AS r ON r.id = m.role_id
           WHERE m.model_type LIKE '%User'"""
    ).fetchall()
    result: dict[int, str] = {}
    for user_id, role in rows:
        if user_id in result:
            raise ValueError(f"user id {user_id} has multiple roles; resolve this before export")
        if role not in ROLE_NAMES:
            raise ValueError(f"unsupported Laravel role {role!r} for user id {user_id}")
        result[user_id] = role
    return result


def inspect_database(connection: sqlite3.Connection) -> dict[str, int]:
    return {
        table: connection.execute(f"SELECT COUNT(*) FROM {quote_identifier(table)}").fetchone()[0]
        for (table,) in connection.execute(
            "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'"
        )
    }


def create_export(connection: sqlite3.Connection, target: dict[str, dict[str, str]]) -> tuple[str, dict[str, int]]:
    tables = inspect_database(connection)
    foreign_key_errors = connection.execute("PRAGMA foreign_key_check").fetchall()
    if foreign_key_errors:
        raise ValueError(f"source SQLite has {len(foreign_key_errors)} foreign-key violations")

    role_map = role_by_user(connection)
    user_ids = {row[0] for row in connection.execute("SELECT id FROM users")}
    missing_roles = user_ids - role_map.keys()
    if missing_roles:
        raise ValueError(f"{len(missing_roles)} users have no Laravel role; resolve roles before export")

    counts: dict[str, int] = {}
    inserts: list[str] = []
    for table in TABLE_ORDER:
        if table not in tables:
            raise ValueError(f"source database is missing expected table {table!r}")
        if table not in target:
            raise ValueError(f"target Prisma migration is missing expected table {table!r}")
        source_columns = {column[1] for column in connection.execute(f"PRAGMA table_info({quote_identifier(table)})")}
        mapping = {column: column for column in source_columns & target[table].keys()}
        if table == "presensi_siswa" and "jadwal_pelajaran_id" in source_columns:
            mapping["jadwal_id"] = "jadwal_pelajaran_id"
        if table == "users":
            if "role" not in target[table]:
                raise ValueError("target users table is missing the role column")
            mapping["role"] = "__laravel_role__"

        names = list(mapping)
        query_columns = list(dict.fromkeys(value for value in mapping.values() if value != "__laravel_role__"))
        select_sql = ", ".join(quote_identifier(column) for column in query_columns)
        records = connection.execute(f"SELECT {select_sql} FROM {quote_identifier(table)} ORDER BY id").fetchall()
        counts[table] = len(records)
        for values in records:
            source = dict(zip(query_columns, values))
            output: list[object] = []
            for destination, source_name in mapping.items():
                if table == "users" and destination == "role":
                    output.append(role_map[int(source["id"])])
                    continue
                value = source[source_name]
                if "BOOLEAN" in target[table][destination] and value is not None:
                    value = bool(value)
                output.append(value)
            columns_sql = ", ".join(quote_identifier(column) for column in names)
            values_sql = ", ".join(quote_value(value) for value in output)
            inserts.append(
                f"INSERT INTO {quote_identifier(table)} ({columns_sql}) VALUES ({values_sql});"
            )

    guard = " OR ".join(
        f"EXISTS (SELECT 1 FROM {quote_identifier(table)} LIMIT 1)" for table in TABLE_ORDER
    )
    sql = [
        "-- Generated from Laravel SQLite. Contains personal data and password hashes.",
        "-- Review the target database and keep this file private.",
        "BEGIN;",
        "DO $$ BEGIN",
        f"  IF {guard} THEN",
        "    RAISE EXCEPTION 'Import target is not empty; refusing to continue';",
        "  END IF;",
        "END $$;",
        f"-- Target app tables: {', '.join(TABLE_ORDER)}",
        *inserts,
    ]
    for table in TABLE_ORDER:
        sql.append(
            f"SELECT setval(pg_get_serial_sequence('public.{quote_identifier(table)}', 'id'), "
            f"COALESCE((SELECT MAX(id) FROM {quote_identifier(table)}), 1), "
            f"EXISTS (SELECT 1 FROM {quote_identifier(table)}));"
        )
    sql.append("COMMIT;")
    return "\n".join(sql) + "\n", counts


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source", required=True, type=Path, help="Laravel SQLite file (opened read-only)")
    parser.add_argument("--migration", type=Path, default=Path("prisma/migrations/20261217000000_initial_schema/migration.sql"))
    parser.add_argument("--inspect", action="store_true", help="show table counts only; do not export row data")
    parser.add_argument("--dry-run", action="store_true", help="validate role and column mapping without writing an export")
    parser.add_argument("--output", type=Path, help="private SQL output file; required for export")
    args = parser.parse_args()

    if not args.source.is_file():
        parser.error(f"source SQLite file does not exist: {args.source}")
    if args.inspect and args.dry_run:
        parser.error("choose either --inspect or --dry-run")
    if not args.inspect and not args.dry_run and not args.output:
        parser.error("--output is required unless --inspect or --dry-run is set")
    if args.output and args.output.exists() and not args.output.is_file():
        parser.error("output path must be a file")

    migration = args.migration.read_text(encoding="utf-8")
    target = target_columns(migration)
    uri = f"file:{args.source.resolve()}?mode=ro"
    connection = sqlite3.connect(uri, uri=True)
    connection.row_factory = sqlite3.Row
    try:
        if args.inspect:
            counts = inspect_database(connection)
            for table in TABLE_ORDER:
                print(f"{table}: {counts.get(table, 0)} rows")
            return 0
        sql, counts = create_export(connection, target)
    finally:
        connection.close()

    if args.dry_run:
        print(f"Mapping is valid for {sum(counts.values())} rows across {len(counts)} app tables.")
        print("No export file was written and PostgreSQL was not contacted.")
        return 0

    assert args.output is not None
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(sql, encoding="utf-8")
    os.chmod(args.output, 0o600)
    print(f"Created private import SQL at {args.output} (mode 0600).")
    print(f"Exported {sum(counts.values())} rows across {len(counts)} app tables.")
    print("This did not connect to or modify PostgreSQL.")
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except (OSError, sqlite3.Error, ValueError) as error:
        print(f"Export stopped: {error}", file=sys.stderr)
        raise SystemExit(1)
