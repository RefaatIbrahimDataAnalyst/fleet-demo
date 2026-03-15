CREATE TABLE IF NOT EXISTS roles (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  description TEXT
);

CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL,
  full_name TEXT NOT NULL,
  email TEXT,
  role_id INTEGER NOT NULL,
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (role_id) REFERENCES roles(id)
);

CREATE TABLE IF NOT EXISTS employees (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  employee_code TEXT NOT NULL UNIQUE,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  phone TEXT,
  email TEXT,
  role_name TEXT NOT NULL,
  department TEXT,
  location TEXT,
  photo_url TEXT,
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS service_centers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  address TEXT,
  contact_name TEXT,
  phone TEXT,
  email TEXT,
  specializations TEXT,
  photo_url TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS resellers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  address TEXT,
  contact_name TEXT,
  phone TEXT,
  email TEXT,
  photo_url TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS vehicles (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  vehicle_code TEXT NOT NULL UNIQUE,
  license_plate TEXT NOT NULL UNIQUE,
  make TEXT NOT NULL,
  model TEXT NOT NULL,
  brand TEXT,
  production_year INTEGER,
  color TEXT,
  gear_type TEXT CHECK(gear_type IN ('Automatic','Normal')),
  fuel_type TEXT CHECK(fuel_type IN ('Diesel','Benzin','Electric','Hybrid')),
  tyre_type TEXT CHECK(tyre_type IN ('Winter','Summer','All Seasons')),
  last_oil_change_date TEXT,
  last_oil_change_km INTEGER,
  next_oil_change_date TEXT,
  next_oil_change_km INTEGER,
  vin TEXT NOT NULL UNIQUE,
  mileage INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL CHECK(status IN ('Active','In Service','Out of Service','Decommissioned')),
  purchase_date TEXT,
  purchase_price REAL,
  owner_company TEXT,
  photo_url TEXT,
  reseller_id INTEGER,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (reseller_id) REFERENCES resellers(id)
);

CREATE TABLE IF NOT EXISTS vehicle_assignments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  vehicle_id INTEGER NOT NULL,
  employee_id INTEGER NOT NULL,
  start_date TEXT NOT NULL,
  end_date TEXT,
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (vehicle_id) REFERENCES vehicles(id),
  FOREIGN KEY (employee_id) REFERENCES employees(id)
);

CREATE TABLE IF NOT EXISTS inspections (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  vehicle_id INTEGER NOT NULL,
  inspection_type TEXT NOT NULL CHECK(inspection_type IN ('TUV','MOT','Safety','Emissions')),
  inspection_date TEXT NOT NULL,
  expiry_date TEXT NOT NULL,
  status TEXT NOT NULL CHECK(status IN ('Valid','Expiring Soon','Expired')),
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (vehicle_id) REFERENCES vehicles(id)
);

CREATE TABLE IF NOT EXISTS services (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  vehicle_id INTEGER NOT NULL,
  service_center_id INTEGER,
  service_type TEXT NOT NULL,
  service_date TEXT,
  mileage_at_service INTEGER,
  cost REAL,
  next_service_date TEXT,
  next_service_mileage INTEGER,
  status TEXT NOT NULL DEFAULT 'Completed' CHECK(status IN ('Completed','Pending','Scheduled')),
  notes TEXT,
  photo_url TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (vehicle_id) REFERENCES vehicles(id),
  FOREIGN KEY (service_center_id) REFERENCES service_centers(id)
);

CREATE TABLE IF NOT EXISTS insurance_policies (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  vehicle_id INTEGER NOT NULL,
  provider TEXT NOT NULL,
  policy_number TEXT NOT NULL,
  coverage_type TEXT,
  start_date TEXT,
  expiry_date TEXT NOT NULL,
  annual_premium REAL,
  status TEXT NOT NULL DEFAULT 'Active' CHECK(status IN ('Active','Expiring Soon','Expired')),
  photo_url TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (vehicle_id) REFERENCES vehicles(id)
);

CREATE TABLE IF NOT EXISTS expenses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  vehicle_id INTEGER NOT NULL,
  employee_id INTEGER,
  expense_date TEXT NOT NULL,
  category TEXT NOT NULL CHECK(category IN ('Service','Repair','Fuel','Insurance','Fine','Other')),
  description TEXT,
  amount REAL NOT NULL,
  reference_id INTEGER,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (vehicle_id) REFERENCES vehicles(id),
  FOREIGN KEY (employee_id) REFERENCES employees(id)
);

CREATE TABLE IF NOT EXISTS fines (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  vehicle_id INTEGER NOT NULL,
  employee_id INTEGER,
  responsible_employee_id INTEGER,
  assignment_id INTEGER,
  issue_date TEXT NOT NULL,
  reason TEXT NOT NULL,
  amount REAL NOT NULL,
  status TEXT NOT NULL DEFAULT 'Open' CHECK(status IN ('Open','Paid','Disputed')),
  due_date TEXT,
  paid_date TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (vehicle_id) REFERENCES vehicles(id),
  FOREIGN KEY (employee_id) REFERENCES employees(id),
  FOREIGN KEY (responsible_employee_id) REFERENCES employees(id),
  FOREIGN KEY (assignment_id) REFERENCES vehicle_assignments(id)
);

CREATE TABLE IF NOT EXISTS appointments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  vehicle_id INTEGER NOT NULL,
  appointment_type TEXT NOT NULL CHECK(appointment_type IN ('Inspection','Service','Insurance','Other')),
  appointment_date TEXT NOT NULL,
  service_center_id INTEGER,
  status TEXT NOT NULL DEFAULT 'Scheduled' CHECK(status IN ('Scheduled','Completed','Cancelled')),
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (vehicle_id) REFERENCES vehicles(id),
  FOREIGN KEY (service_center_id) REFERENCES service_centers(id)
);

CREATE TABLE IF NOT EXISTS issue_reports (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  vehicle_id INTEGER NOT NULL,
  employee_id INTEGER NOT NULL,
  report_date TEXT NOT NULL,
  issue_type TEXT,
  description TEXT NOT NULL,
  photo_url TEXT,
  latitude REAL,
  longitude REAL,
  status TEXT NOT NULL DEFAULT 'Open' CHECK(status IN ('Open','In Progress','Resolved','Closed')),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (vehicle_id) REFERENCES vehicles(id),
  FOREIGN KEY (employee_id) REFERENCES employees(id)
);

CREATE TABLE IF NOT EXISTS gps_locations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  vehicle_id INTEGER NOT NULL,
  latitude REAL NOT NULL,
  longitude REAL NOT NULL,
  speed_kmh REAL,
  recorded_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (vehicle_id) REFERENCES vehicles(id)
);

CREATE TABLE IF NOT EXISTS notifications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  vehicle_id INTEGER,
  employee_id INTEGER,
  channel TEXT NOT NULL CHECK(channel IN ('Email','SMS','WhatsApp','InApp')),
  event_type TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Pending' CHECK(status IN ('Pending','Sent','Failed')),
  scheduled_for TEXT,
  sent_at TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (vehicle_id) REFERENCES vehicles(id),
  FOREIGN KEY (employee_id) REFERENCES employees(id)
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER,
  action TEXT NOT NULL,
  entity_name TEXT NOT NULL,
  entity_id INTEGER,
  metadata TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE INDEX IF NOT EXISTS idx_vehicles_status ON vehicles(status);
CREATE INDEX IF NOT EXISTS idx_assignments_vehicle ON vehicle_assignments(vehicle_id);
CREATE INDEX IF NOT EXISTS idx_assignments_employee ON vehicle_assignments(employee_id);
CREATE INDEX IF NOT EXISTS idx_services_vehicle ON services(vehicle_id);
CREATE INDEX IF NOT EXISTS idx_inspections_vehicle ON inspections(vehicle_id);
CREATE INDEX IF NOT EXISTS idx_expenses_vehicle ON expenses(vehicle_id);
CREATE INDEX IF NOT EXISTS idx_fines_vehicle ON fines(vehicle_id);
CREATE INDEX IF NOT EXISTS idx_fines_responsible_employee ON fines(responsible_employee_id);
CREATE INDEX IF NOT EXISTS idx_insurance_vehicle ON insurance_policies(vehicle_id);
CREATE INDEX IF NOT EXISTS idx_notifications_status ON notifications(status);

CREATE VIEW IF NOT EXISTS vw_current_vehicle_assignments AS
SELECT
  va.vehicle_id,
  va.employee_id,
  e.employee_code,
  e.first_name || ' ' || e.last_name AS employee_name,
  va.start_date,
  va.end_date
FROM vehicle_assignments va
JOIN employees e ON e.id = va.employee_id
WHERE va.end_date IS NULL;

CREATE VIEW IF NOT EXISTS vw_vehicle_tuv_status AS
SELECT
  v.id AS vehicle_id,
  v.license_plate,
  v.make,
  v.model,
  i.expiry_date,
  CASE
    WHEN DATE(i.expiry_date) < DATE('now') THEN 'Expired'
    WHEN DATE(i.expiry_date) <= DATE('now', '+30 days') THEN 'Expiring Soon'
    ELSE 'Valid'
  END AS tuv_status,
  CAST(julianday(i.expiry_date) - julianday('now') AS INTEGER) AS days_remaining
FROM vehicles v
LEFT JOIN inspections i
  ON i.vehicle_id = v.id
  AND i.inspection_type = 'TUV'
  AND i.id = (
    SELECT i2.id FROM inspections i2
    WHERE i2.vehicle_id = v.id AND i2.inspection_type = 'TUV'
    ORDER BY DATE(i2.expiry_date) DESC
    LIMIT 1
  );

CREATE VIEW IF NOT EXISTS vw_vehicle_service_status AS
SELECT
  v.id AS vehicle_id,
  v.license_plate,
  v.make,
  v.model,
  s.next_service_date,
  s.next_service_mileage,
  v.mileage AS current_mileage,
  CASE
    WHEN s.next_service_date IS NOT NULL AND DATE(s.next_service_date) < DATE('now') THEN 'Overdue'
    WHEN s.next_service_date IS NOT NULL AND DATE(s.next_service_date) <= DATE('now', '+30 days') THEN 'Due Soon'
    WHEN s.next_service_mileage IS NOT NULL AND v.mileage >= s.next_service_mileage THEN 'Overdue'
    WHEN s.next_service_mileage IS NOT NULL AND v.mileage >= (s.next_service_mileage - 1000) THEN 'Due Soon'
    ELSE 'On Track'
  END AS service_status
FROM vehicles v
LEFT JOIN services s
  ON s.vehicle_id = v.id
  AND s.id = (
    SELECT s2.id FROM services s2
    WHERE s2.vehicle_id = v.id
    ORDER BY DATE(COALESCE(s2.service_date, s2.created_at)) DESC
    LIMIT 1
  );

CREATE VIEW IF NOT EXISTS vw_fleet_summary AS
SELECT
  (SELECT COUNT(*) FROM vehicles) AS total_vehicles,
  (SELECT COUNT(*) FROM vehicles WHERE status = 'Active') AS active_vehicles,
  (SELECT COUNT(*) FROM vehicles WHERE status = 'In Service') AS in_service_vehicles,
  (SELECT COUNT(*) FROM vehicles WHERE status = 'Out of Service') AS out_of_service_vehicles,
  (SELECT COUNT(*) FROM vehicles WHERE status = 'Decommissioned') AS decommissioned_vehicles,
  (SELECT COUNT(*) FROM vw_vehicle_tuv_status WHERE tuv_status = 'Expired') AS tuv_expired,
  (SELECT COUNT(*) FROM vw_vehicle_tuv_status WHERE tuv_status = 'Expiring Soon') AS tuv_expiring_soon,
  (SELECT COUNT(*) FROM vw_vehicle_service_status WHERE service_status = 'Overdue') AS service_overdue,
  (SELECT COUNT(*) FROM employees WHERE is_active = 1) AS active_employees;

CREATE VIEW IF NOT EXISTS vw_expense_by_category AS
SELECT
  category,
  ROUND(SUM(amount), 2) AS total_amount,
  COUNT(*) AS entries_count
FROM expenses
GROUP BY category;

CREATE VIEW IF NOT EXISTS vw_expense_by_vehicle AS
SELECT
  v.id AS vehicle_id,
  v.license_plate,
  v.make,
  v.model,
  ROUND(COALESCE(SUM(e.amount), 0), 2) AS total_expenses,
  COUNT(e.id) AS entries_count
FROM vehicles v
LEFT JOIN expenses e ON e.vehicle_id = v.id
GROUP BY v.id, v.license_plate, v.make, v.model;

CREATE VIEW IF NOT EXISTS vw_driver_fines AS
SELECT
  e.id AS employee_id,
  e.employee_code,
  e.first_name || ' ' || e.last_name AS employee_name,
  COUNT(f.id) AS fines_count,
  ROUND(COALESCE(SUM(f.amount), 0), 2) AS total_fine_amount,
  ROUND(COALESCE(SUM(CASE WHEN f.status = 'Open' THEN f.amount ELSE 0 END), 0), 2) AS open_fine_amount
FROM employees e
LEFT JOIN fines f ON COALESCE(f.responsible_employee_id, f.employee_id) = e.id
GROUP BY e.id, e.employee_code, employee_name;

CREATE VIEW IF NOT EXISTS vw_fine_responsibility AS
SELECT
  f.id,
  f.vehicle_id,
  v.license_plate,
  f.issue_date,
  f.reason,
  f.amount,
  f.status,
  f.due_date,
  f.paid_date,
  f.assignment_id,
  COALESCE(f.responsible_employee_id, f.employee_id, va.employee_id) AS responsible_employee_id,
  COALESCE(re.first_name || ' ' || re.last_name, 'Unassigned') AS responsible_employee_name,
  va.start_date AS assignment_start_date,
  va.end_date AS assignment_end_date
FROM fines f
JOIN vehicles v ON v.id = f.vehicle_id
LEFT JOIN vehicle_assignments va ON va.id = f.assignment_id
LEFT JOIN employees re ON re.id = COALESCE(f.responsible_employee_id, f.employee_id, va.employee_id);

CREATE VIEW IF NOT EXISTS vw_upcoming_alerts AS
SELECT
  'TUV' AS alert_type,
  vehicle_id,
  license_plate,
  expiry_date AS alert_date,
  days_remaining,
  tuv_status AS severity
FROM vw_vehicle_tuv_status
WHERE expiry_date IS NOT NULL AND tuv_status IN ('Expired', 'Expiring Soon')
UNION ALL
SELECT
  'SERVICE' AS alert_type,
  vehicle_id,
  license_plate,
  next_service_date AS alert_date,
  NULL AS days_remaining,
  service_status AS severity
FROM vw_vehicle_service_status
WHERE service_status IN ('Overdue', 'Due Soon');
