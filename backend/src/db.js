const fs = require("fs");
const path = require("path");
const Database = require("better-sqlite3");
const { dbPath } = require("./config");

const schemaFile = path.join(__dirname, "..", "sql", "schema.sql");
const seedFile = path.join(__dirname, "..", "sql", "seed.sql");

const db = new Database(dbPath);
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

function initializeDatabase() {
  // Recreate mutable reporting views from latest schema definitions.
  db.exec("DROP VIEW IF EXISTS vw_driver_fines");
  db.exec("DROP VIEW IF EXISTS vw_fine_responsibility");

  const schemaSql = fs.readFileSync(schemaFile, "utf8");
  try {
    db.exec(schemaSql);
  } catch (err) {
    const message = String((err && err.message) || "");
    const missingFineColumns =
      message.includes("responsible_employee_id") || message.includes("assignment_id");
    if (!missingFineColumns) {
      throw err;
    }

    // Legacy databases may fail view creation before migrations run; add columns then retry.
    try {
      db.exec("ALTER TABLE fines ADD COLUMN responsible_employee_id INTEGER");
    } catch (_ignore) {
      // Ignore when column already exists.
    }
    try {
      db.exec("ALTER TABLE fines ADD COLUMN assignment_id INTEGER");
    } catch (_ignore) {
      // Ignore when column already exists.
    }

    db.exec(schemaSql);
  }

  // Lightweight migrations for existing databases.
  const migrations = [
    "ALTER TABLE vehicles ADD COLUMN owner_company TEXT",
    "ALTER TABLE vehicles ADD COLUMN photo_url TEXT",
    "ALTER TABLE employees ADD COLUMN photo_url TEXT",
    "ALTER TABLE services ADD COLUMN photo_url TEXT",
    "ALTER TABLE service_centers ADD COLUMN photo_url TEXT",
    "ALTER TABLE resellers ADD COLUMN photo_url TEXT",
    "ALTER TABLE insurance_policies ADD COLUMN photo_url TEXT",
    "ALTER TABLE vehicles ADD COLUMN gear_type TEXT",
    "ALTER TABLE vehicles ADD COLUMN fuel_type TEXT",
    "ALTER TABLE vehicles ADD COLUMN tyre_type TEXT",
    "ALTER TABLE vehicles ADD COLUMN last_oil_change_date TEXT",
    "ALTER TABLE vehicles ADD COLUMN last_oil_change_km INTEGER",
    "ALTER TABLE vehicles ADD COLUMN next_oil_change_date TEXT",
    "ALTER TABLE vehicles ADD COLUMN next_oil_change_km INTEGER",
    "ALTER TABLE fines ADD COLUMN responsible_employee_id INTEGER",
    "ALTER TABLE fines ADD COLUMN assignment_id INTEGER",
  ];
  migrations.forEach((sql) => {
    try {
      db.exec(sql);
    } catch (_err) {
      // Ignore when column already exists.
    }
  });

  // Backfill fine responsibility using assignment history at fine issue date.
  try {
    db.exec(
      `UPDATE fines
       SET assignment_id = (
         SELECT va.id
         FROM vehicle_assignments va
         WHERE va.vehicle_id = fines.vehicle_id
           AND DATE(va.start_date) <= DATE(fines.issue_date)
           AND (va.end_date IS NULL OR DATE(va.end_date) >= DATE(fines.issue_date))
         ORDER BY DATE(va.start_date) DESC, va.id DESC
         LIMIT 1
       )
       WHERE assignment_id IS NULL`
    );
  } catch (_err) {
    // Ignore if update cannot run during first-time initialization.
  }

  try {
    db.exec(
      `UPDATE fines
       SET responsible_employee_id = COALESCE(
         responsible_employee_id,
         employee_id,
         (
           SELECT va.employee_id
           FROM vehicle_assignments va
           WHERE va.id = fines.assignment_id
           LIMIT 1
         )
       )
       WHERE responsible_employee_id IS NULL`
    );
  } catch (_err) {
    // Ignore if update cannot run during first-time initialization.
  }

  const row = db.prepare("SELECT COUNT(*) AS count FROM users").get();
  if (!row || row.count === 0) {
    const seedSql = fs.readFileSync(seedFile, "utf8");
    db.exec(seedSql);
  }
}

module.exports = {
  db,
  initializeDatabase,
};
