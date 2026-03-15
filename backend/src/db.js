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
  const schemaSql = fs.readFileSync(schemaFile, "utf8");
  db.exec(schemaSql);

  // Lightweight migrations for existing databases.
  const migrations = [
    "ALTER TABLE vehicles ADD COLUMN owner_company TEXT",
    "ALTER TABLE vehicles ADD COLUMN photo_url TEXT",
    "ALTER TABLE employees ADD COLUMN photo_url TEXT",
    "ALTER TABLE services ADD COLUMN photo_url TEXT",
    "ALTER TABLE service_centers ADD COLUMN photo_url TEXT",
    "ALTER TABLE resellers ADD COLUMN photo_url TEXT",
    "ALTER TABLE insurance_policies ADD COLUMN photo_url TEXT",
  ];
  migrations.forEach((sql) => {
    try {
      db.exec(sql);
    } catch (_err) {
      // Ignore when column already exists.
    }
  });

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
