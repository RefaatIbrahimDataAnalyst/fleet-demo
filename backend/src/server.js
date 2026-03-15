const path = require("path");
const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const { port, staticRoot, corsOrigins, externalApiBase } = require("./config");

let db = null;
if (!externalApiBase) {
  const dbModule = require("./db");
  db = dbModule.db;
  dbModule.initializeDatabase();
}

const app = express();

app.use(
  cors(
    corsOrigins.length
      ? {
          origin(origin, callback) {
            if (!origin || corsOrigins.includes(origin)) {
              return callback(null, true);
            }
            return callback(new Error("CORS origin is not allowed"));
          },
        }
      : {}
  )
);
app.use(express.json({ limit: "12mb" }));
app.use(morgan("dev"));
app.use(express.static(staticRoot));

app.use("/api", (req, res, next) => {
  res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
  res.setHeader("Pragma", "no-cache");
  res.setHeader("Expires", "0");
  next();
});

async function proxyApiRequest(req, res) {
  try {
    const targetUrl = `${externalApiBase}${req.originalUrl}`;
    const headers = { ...req.headers };
    delete headers.host;
    delete headers["content-length"];

    const hasBody = !["GET", "HEAD"].includes(req.method);
    const response = await fetch(targetUrl, {
      method: req.method,
      headers,
      body: hasBody ? JSON.stringify(req.body || {}) : undefined,
    });

    const bodyText = await response.text();
    const blockedHeaders = new Set([
      "connection",
      "content-length",
      "content-encoding",
      "transfer-encoding",
    ]);
    response.headers.forEach((value, key) => {
      if (!blockedHeaders.has(String(key).toLowerCase())) {
        res.setHeader(key, value);
      }
    });

    res.status(response.status).send(bodyText);
  } catch (error) {
    console.error("API proxy failed:", error);
    res.status(502).json({ success: false, message: "Upstream API is unavailable" });
  }
}

if (externalApiBase) {
  app.use("/api", (req, res) => {
    proxyApiRequest(req, res);
  });
}

function sanitizeValue(value) {
  if (typeof value === "string") {
    return value.replace(/\u0000/g, "").trim();
  }
  if (Array.isArray(value)) {
    return value.map((item) => sanitizeValue(item));
  }
  if (value && typeof value === "object") {
    const out = {};
    Object.keys(value).forEach((key) => {
      out[key] = sanitizeValue(value[key]);
    });
    return out;
  }
  return value;
}

app.use((req, res, next) => {
  if (req.body && typeof req.body === "object") {
    req.body = sanitizeValue(req.body);
  }
  next();
});

function ok(res, data) {
  return res.json({ success: true, data });
}

function fail(res, status, message) {
  return res.status(status).json({ success: false, message });
}

function getRequestRole(req) {
  const role = (req.get("x-user-role") || "").trim().toLowerCase();
  return role || null;
}

function computeTuvStatus(expiryDate) {
  if (!expiryDate) return "Valid";
  const today = new Date();
  const end = new Date(expiryDate);
  const diffDays = Math.ceil((end - today) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) return "Expired";
  if (diffDays <= 30) return "Expiring Soon";
  return "Valid";
}

const GEAR_TYPES = new Set(["Automatic", "Normal"]);
const FUEL_TYPES = new Set(["Diesel", "Benzin", "Electric", "Hybrid"]);
const TYRE_TYPES = new Set(["Winter", "Summer", "All Seasons"]);

function validateVehicleEnums(payload) {
  if (payload.gearType && !GEAR_TYPES.has(payload.gearType)) {
    return "gearType must be one of: Automatic, Normal";
  }
  if (payload.fuelType && !FUEL_TYPES.has(payload.fuelType)) {
    return "fuelType must be one of: Diesel, Benzin, Electric, Hybrid";
  }
  if (payload.tyreType && !TYRE_TYPES.has(payload.tyreType)) {
    return "tyreType must be one of: Winter, Summer, All Seasons";
  }
  return null;
}

function resolveFineResponsibility(vehicleId, issueDate) {
  return db
    .prepare(
      `SELECT va.id AS assignment_id, va.employee_id,
              e.first_name || ' ' || e.last_name AS employee_name,
              va.start_date, va.end_date
       FROM vehicle_assignments va
       JOIN employees e ON e.id = va.employee_id
       WHERE va.vehicle_id = ?
         AND DATE(va.start_date) <= DATE(?)
         AND (va.end_date IS NULL OR DATE(va.end_date) >= DATE(?))
       ORDER BY DATE(va.start_date) DESC, va.id DESC
       LIMIT 1`
    )
    .get(vehicleId, issueDate, issueDate);
}

function toVehicleRow(row) {
  return {
    id: row.id,
    vehicleCode: row.vehicle_code,
    licensePlate: row.license_plate,
    make: row.make,
    model: row.model,
    brand: row.brand,
    productionYear: row.production_year,
    color: row.color,
    gearType: row.gear_type || null,
    fuelType: row.fuel_type || null,
    tyreType: row.tyre_type || null,
    lastOilChangeDate: row.last_oil_change_date || null,
    lastOilChangeKm: row.last_oil_change_km || null,
    nextOilChangeDate: row.next_oil_change_date || null,
    nextOilChangeKm: row.next_oil_change_km || null,
    vin: row.vin,
    mileage: row.mileage,
    status: row.status,
    purchaseDate: row.purchase_date,
    purchasePrice: row.purchase_price,
    ownerCompany: row.owner_company || null,
    photoUrl: row.photo_url || null,
    resellerId: row.reseller_id || null,
  };
}

app.use("/api", (req, res, next) => {
  if (externalApiBase) {
    return next();
  }

  if (req.path === "/auth/login" || req.path === "/health") {
    return next();
  }

  const role = getRequestRole(req);
  const isWrite = ["POST", "PUT", "DELETE", "PATCH"].includes(req.method);
  if (isWrite && !role) {
    return fail(res, 401, "Authentication role is required for write operations");
  }
  if (!role) {
    return next();
  }

  if (isWrite && role !== "admin" && role !== "manager") {
    return fail(res, 403, "You do not have permission to modify data");
  }

  if (role === "driver") {
    if (req.method !== "GET") {
      return fail(res, 403, "Drivers have read-only access");
    }
    const allowed = [
      "/vehicles",
      "/employees",
      "/lookups/vehicles",
      "/lookups/employees",
    ];
    const isAllowed = allowed.some((prefix) => req.path === prefix || req.path.startsWith(`${prefix}/`));
    if (!isAllowed) {
      return fail(res, 403, "Drivers can only view vehicles and employees");
    }
  }

  next();
});

app.get("/api/health", (req, res) => {
  ok(res, {
    service: "vehicle-fleet-api",
    status: "up",
    timestamp: new Date().toISOString(),
  });
});

app.post("/api/auth/login", (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) {
    return fail(res, 400, "username and password are required");
  }

  const user = db
    .prepare(
      `SELECT u.id, u.username, u.full_name, u.email, r.name AS role
       FROM users u
       JOIN roles r ON r.id = u.role_id
       WHERE u.username = ? AND u.password = ? AND u.is_active = 1`
    )
    .get(username, password);

  if (!user) {
    return fail(res, 401, "Invalid credentials");
  }

  ok(res, {
    token: `demo-token-${user.id}`,
    user: {
      id: user.id,
      username: user.username,
      fullName: user.full_name,
      email: user.email,
      role: user.role,
    },
  });
});

app.get("/api/vehicles", (req, res) => {
  const rows = db
    .prepare(
      `SELECT v.*, cva.employee_name AS assigned_driver,
              tv.expiry_date AS tuv_expiry_date,
              tv.tuv_status,
              r.name AS reseller_name,
              r.photo_url AS reseller_photo_url
       FROM vehicles v
       LEFT JOIN vw_current_vehicle_assignments cva ON cva.vehicle_id = v.id
       LEFT JOIN vw_vehicle_tuv_status tv ON tv.vehicle_id = v.id
       LEFT JOIN resellers r ON r.id = v.reseller_id
       ORDER BY v.id ASC`
    )
    .all();
  const data = rows.map((row) => ({
    ...toVehicleRow(row),
    assignedDriver: row.assigned_driver || null,
    tuvExpiryDate: row.tuv_expiry_date || null,
    tuvStatus: row.tuv_status || "Valid",
    resellerName: row.reseller_name || null,
    resellerPhotoUrl: row.reseller_photo_url || null,
  }));
  ok(res, data);
});

app.get("/api/vehicles/:id", (req, res) => {
  const row = db.prepare("SELECT * FROM vehicles WHERE id = ?").get(req.params.id);
  if (!row) return fail(res, 404, "Vehicle not found");
  ok(res, toVehicleRow(row));
});

app.post("/api/vehicles", (req, res) => {
  const payload = req.body || {};
  const required = ["licensePlate", "make", "model", "vin", "status"];
  for (const field of required) {
    if (!payload[field]) return fail(res, 400, `${field} is required`);
  }

  const enumError = validateVehicleEnums(payload);
  if (enumError) return fail(res, 400, enumError);

  const stmt = db.prepare(
     `INSERT INTO vehicles (vehicle_code, license_plate, make, model, brand, production_year, color, gear_type, fuel_type, tyre_type, last_oil_change_date, last_oil_change_km, next_oil_change_date, next_oil_change_km, vin, mileage, status, purchase_date, purchase_price, owner_company, photo_url, reseller_id)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );

  const vehicleCode = payload.vehicleCode || `VH-${String(Date.now()).slice(-6)}`;
  const result = stmt.run(
    vehicleCode,
    payload.licensePlate,
    payload.make,
    payload.model,
    payload.brand || null,
    payload.productionYear || null,
    payload.color || null,
    payload.gearType || null,
    payload.fuelType || null,
    payload.tyreType || null,
    payload.lastOilChangeDate || null,
    payload.lastOilChangeKm || null,
    payload.nextOilChangeDate || null,
    payload.nextOilChangeKm || null,
    payload.vin,
    payload.mileage || 0,
    payload.status,
    payload.purchaseDate || null,
    payload.purchasePrice || null,
    payload.ownerCompany || null,
    payload.photoUrl || null,
    payload.resellerId || null
  );

  if (payload.tuvExpiryDate) {
    db.prepare(
      `INSERT INTO inspections (vehicle_id, inspection_type, inspection_date, expiry_date, status, notes)
       VALUES (?, 'TUV', DATE('now'), ?, ?, ?)`
    ).run(
      result.lastInsertRowid,
      payload.tuvExpiryDate,
      computeTuvStatus(payload.tuvExpiryDate),
      "Created with vehicle"
    );
  }

  const created = db.prepare("SELECT * FROM vehicles WHERE id = ?").get(result.lastInsertRowid);
  ok(res, toVehicleRow(created));
});

app.put("/api/vehicles/:id", (req, res) => {
  const payload = req.body || {};
  const existing = db.prepare("SELECT * FROM vehicles WHERE id = ?").get(req.params.id);
  if (!existing) return fail(res, 404, "Vehicle not found");

  const enumError = validateVehicleEnums(payload);
  if (enumError) return fail(res, 400, enumError);

  db.prepare(
    `UPDATE vehicles SET
      license_plate = ?,
      make = ?,
      model = ?,
      brand = ?,
      production_year = ?,
      color = ?,
      gear_type = ?,
      fuel_type = ?,
      tyre_type = ?,
      last_oil_change_date = ?,
      last_oil_change_km = ?,
      next_oil_change_date = ?,
      next_oil_change_km = ?,
      vin = ?,
      mileage = ?,
      status = ?,
      purchase_date = ?,
      purchase_price = ?,
      owner_company = ?,
      photo_url = ?,
      reseller_id = ?,
      updated_at = CURRENT_TIMESTAMP
    WHERE id = ?`
  ).run(
    payload.licensePlate ?? existing.license_plate,
    payload.make ?? existing.make,
    payload.model ?? existing.model,
    payload.brand ?? existing.brand,
    payload.productionYear ?? existing.production_year,
    payload.color ?? existing.color,
    payload.gearType ?? existing.gear_type,
    payload.fuelType ?? existing.fuel_type,
    payload.tyreType ?? existing.tyre_type,
    payload.lastOilChangeDate ?? existing.last_oil_change_date,
    payload.lastOilChangeKm ?? existing.last_oil_change_km,
    payload.nextOilChangeDate ?? existing.next_oil_change_date,
    payload.nextOilChangeKm ?? existing.next_oil_change_km,
    payload.vin ?? existing.vin,
    payload.mileage ?? existing.mileage,
    payload.status ?? existing.status,
    payload.purchaseDate ?? existing.purchase_date,
    payload.purchasePrice ?? existing.purchase_price,
    payload.ownerCompany ?? existing.owner_company,
    payload.photoUrl ?? existing.photo_url,
    payload.resellerId ?? existing.reseller_id,
    req.params.id
  );

  if (payload.tuvExpiryDate) {
    db.prepare(
      `INSERT INTO inspections (vehicle_id, inspection_type, inspection_date, expiry_date, status, notes)
       VALUES (?, 'TUV', DATE('now'), ?, ?, ?)`
    ).run(
      req.params.id,
      payload.tuvExpiryDate,
      computeTuvStatus(payload.tuvExpiryDate),
      "Updated from vehicle edit"
    );
  }

  const updated = db.prepare("SELECT * FROM vehicles WHERE id = ?").get(req.params.id);
  ok(res, toVehicleRow(updated));
});

app.delete("/api/vehicles/:id", (req, res) => {
  const trx = db.transaction((vehicleId) => {
    db.prepare("DELETE FROM vehicle_assignments WHERE vehicle_id = ?").run(vehicleId);
    db.prepare("DELETE FROM inspections WHERE vehicle_id = ?").run(vehicleId);
    db.prepare("DELETE FROM services WHERE vehicle_id = ?").run(vehicleId);
    db.prepare("DELETE FROM expenses WHERE vehicle_id = ?").run(vehicleId);
    db.prepare("DELETE FROM fines WHERE vehicle_id = ?").run(vehicleId);
    db.prepare("DELETE FROM appointments WHERE vehicle_id = ?").run(vehicleId);
    db.prepare("DELETE FROM issue_reports WHERE vehicle_id = ?").run(vehicleId);
    db.prepare("DELETE FROM gps_locations WHERE vehicle_id = ?").run(vehicleId);
    db.prepare("DELETE FROM insurance_policies WHERE vehicle_id = ?").run(vehicleId);
    db.prepare("DELETE FROM notifications WHERE vehicle_id = ?").run(vehicleId);
    return db.prepare("DELETE FROM vehicles WHERE id = ?").run(vehicleId);
  });
  const result = trx(req.params.id);
  if (result.changes === 0) return fail(res, 404, "Vehicle not found");
  ok(res, { deleted: true });
});

app.get("/api/employees", (req, res) => {
  const rows = db
    .prepare(
      `SELECT e.*, va.id AS assignment_id, va.vehicle_id, v.license_plate
       FROM employees e
       LEFT JOIN vehicle_assignments va ON va.employee_id = e.id AND va.end_date IS NULL
       LEFT JOIN vehicles v ON v.id = va.vehicle_id
       ORDER BY e.id ASC`
    )
    .all();
  const data = rows.map((row) => ({
    id: row.id,
    employeeCode: row.employee_code,
    firstName: row.first_name,
    lastName: row.last_name,
    fullName: `${row.first_name} ${row.last_name}`,
    phone: row.phone,
    email: row.email,
    roleName: row.role_name,
    department: row.department,
    location: row.location,
    photoUrl: row.photo_url || null,
    isActive: Boolean(row.is_active),
    assignedVehicle: row.license_plate || null,
    assignedVehicleId: row.vehicle_id || null,
    currentAssignmentId: row.assignment_id || null,
  }));
  ok(res, data);
});

app.post("/api/employees", (req, res) => {
  const payload = req.body || {};
  const required = ["employeeCode", "firstName", "lastName", "roleName"];
  for (const field of required) {
    if (!payload[field]) return fail(res, 400, `${field} is required`);
  }

  const result = db
    .prepare(
      `INSERT INTO employees (employee_code, first_name, last_name, phone, email, role_name, department, location, photo_url)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      payload.employeeCode,
      payload.firstName,
      payload.lastName,
      payload.phone || null,
      payload.email || null,
      payload.roleName,
      payload.department || null,
      payload.location || null,
      payload.photoUrl || payload.photo_url || null
    );

  const row = db.prepare("SELECT * FROM employees WHERE id = ?").get(result.lastInsertRowid);
  ok(res, row);
});

app.put("/api/employees/:id", (req, res) => {
  const id = req.params.id;
  const existing = db.prepare("SELECT * FROM employees WHERE id = ?").get(id);
  if (!existing) return fail(res, 404, "Employee not found");

  const p = req.body || {};
  db.prepare(
    `UPDATE employees SET
      employee_code = ?,
      first_name = ?,
      last_name = ?,
      phone = ?,
      email = ?,
      role_name = ?,
      department = ?,
      location = ?,
      photo_url = ?
    WHERE id = ?`
  ).run(
    p.employeeCode ?? existing.employee_code,
    p.firstName ?? existing.first_name,
    p.lastName ?? existing.last_name,
    p.phone ?? existing.phone,
    p.email ?? existing.email,
    p.roleName ?? existing.role_name,
    p.department ?? existing.department,
    p.location ?? existing.location,
    p.photoUrl ?? p.photo_url ?? existing.photo_url,
    id
  );

  ok(res, db.prepare("SELECT * FROM employees WHERE id = ?").get(id));
});

app.delete("/api/employees/:id", (req, res) => {
  const id = req.params.id;
  const trx = db.transaction((employeeId) => {
    db.prepare("DELETE FROM vehicle_assignments WHERE employee_id = ?").run(employeeId);
    db.prepare("DELETE FROM expenses WHERE employee_id = ?").run(employeeId);
    db.prepare("DELETE FROM fines WHERE employee_id = ?").run(employeeId);
    db.prepare("DELETE FROM issue_reports WHERE employee_id = ?").run(employeeId);
    db.prepare("DELETE FROM notifications WHERE employee_id = ?").run(employeeId);
    return db.prepare("DELETE FROM employees WHERE id = ?").run(employeeId);
  });
  const result = trx(id);
  if (result.changes === 0) return fail(res, 404, "Employee not found");
  ok(res, { deleted: true });
});

app.get("/api/services", (req, res) => {
  const rows = db
    .prepare(
      `SELECT s.*, v.license_plate, v.make, v.model, sc.name AS service_center_name
       FROM services s
       JOIN vehicles v ON v.id = s.vehicle_id
       LEFT JOIN service_centers sc ON sc.id = s.service_center_id
       ORDER BY COALESCE(s.service_date, s.created_at) DESC`
    )
    .all();

  ok(res, rows);
});

app.post("/api/services", (req, res) => {
  const p = req.body || {};
  if (!p.vehicleId || !p.serviceType) {
    return fail(res, 400, "vehicleId and serviceType are required");
  }

  const result = db
    .prepare(
      `INSERT INTO services (vehicle_id, service_center_id, service_type, service_date, mileage_at_service, cost, next_service_date, next_service_mileage, status, notes, photo_url)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      p.vehicleId,
      p.serviceCenterId || null,
      p.serviceType,
      p.serviceDate || null,
      p.mileageAtService || null,
      p.cost || null,
      p.nextServiceDate || null,
      p.nextServiceMileage || null,
      p.status || "Completed",
      p.notes || null,
      p.photoUrl || null
    );

  const row = db.prepare("SELECT * FROM services WHERE id = ?").get(result.lastInsertRowid);
  ok(res, row);
});

app.put("/api/services/:id", (req, res) => {
  const id = req.params.id;
  const existing = db.prepare("SELECT * FROM services WHERE id = ?").get(id);
  if (!existing) return fail(res, 404, "Service record not found");
  const p = req.body || {};

  db.prepare(
    `UPDATE services SET
      vehicle_id = ?,
      service_center_id = ?,
      service_type = ?,
      service_date = ?,
      mileage_at_service = ?,
      cost = ?,
      next_service_date = ?,
      next_service_mileage = ?,
      status = ?,
      notes = ?,
      photo_url = ?
    WHERE id = ?`
  ).run(
    p.vehicleId ?? existing.vehicle_id,
    p.serviceCenterId ?? existing.service_center_id,
    p.serviceType ?? existing.service_type,
    p.serviceDate ?? existing.service_date,
    p.mileageAtService ?? existing.mileage_at_service,
    p.cost ?? existing.cost,
    p.nextServiceDate ?? existing.next_service_date,
    p.nextServiceMileage ?? existing.next_service_mileage,
    p.status ?? existing.status,
    p.notes ?? existing.notes,
    p.photoUrl ?? existing.photo_url,
    id
  );

  ok(res, db.prepare("SELECT * FROM services WHERE id = ?").get(id));
});

app.delete("/api/services/:id", (req, res) => {
  const result = db.prepare("DELETE FROM services WHERE id = ?").run(req.params.id);
  if (result.changes === 0) return fail(res, 404, "Service record not found");
  ok(res, { deleted: true });
});

app.get("/api/expenses", (req, res) => {
  const rows = db
    .prepare(
      `SELECT e.*, v.license_plate,
              COALESCE(emp.first_name || ' ' || emp.last_name, NULL) AS employee_name
       FROM expenses e
       JOIN vehicles v ON v.id = e.vehicle_id
       LEFT JOIN employees emp ON emp.id = e.employee_id
       ORDER BY DATE(e.expense_date) DESC, e.id DESC`
    )
    .all();
  ok(res, rows);
});

app.post("/api/expenses", (req, res) => {
  const p = req.body || {};
  const required = ["vehicleId", "expenseDate", "category", "amount"];
  for (const field of required) {
    if (p[field] === undefined || p[field] === null || p[field] === "") {
      return fail(res, 400, `${field} is required`);
    }
  }

  const result = db
    .prepare(
      `INSERT INTO expenses (vehicle_id, employee_id, expense_date, category, description, amount, reference_id)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      p.vehicleId,
      p.employeeId || null,
      p.expenseDate,
      p.category,
      p.description || null,
      p.amount,
      p.referenceId || null
    );

  const row = db.prepare("SELECT * FROM expenses WHERE id = ?").get(result.lastInsertRowid);
  ok(res, row);
});

app.put("/api/expenses/:id", (req, res) => {
  const id = req.params.id;
  const existing = db.prepare("SELECT * FROM expenses WHERE id = ?").get(id);
  if (!existing) return fail(res, 404, "Expense record not found");
  const p = req.body || {};

  db.prepare(
    `UPDATE expenses SET
      vehicle_id = ?,
      employee_id = ?,
      expense_date = ?,
      category = ?,
      description = ?,
      amount = ?,
      reference_id = ?
    WHERE id = ?`
  ).run(
    p.vehicleId ?? existing.vehicle_id,
    p.employeeId ?? existing.employee_id,
    p.expenseDate ?? existing.expense_date,
    p.category ?? existing.category,
    p.description ?? existing.description,
    p.amount ?? existing.amount,
    p.referenceId ?? existing.reference_id,
    id
  );

  ok(res, db.prepare("SELECT * FROM expenses WHERE id = ?").get(id));
});

app.delete("/api/expenses/:id", (req, res) => {
  const result = db.prepare("DELETE FROM expenses WHERE id = ?").run(req.params.id);
  if (result.changes === 0) return fail(res, 404, "Expense record not found");
  ok(res, { deleted: true });
});

app.get("/api/assignments", (req, res) => {
  const rows = db
    .prepare(
      `SELECT va.id, va.vehicle_id, va.employee_id, va.start_date, va.end_date, va.notes,
              v.license_plate,
              e.employee_code,
              e.first_name || ' ' || e.last_name AS employee_name
       FROM vehicle_assignments va
       JOIN vehicles v ON v.id = va.vehicle_id
       JOIN employees e ON e.id = va.employee_id
       ORDER BY DATE(va.start_date) DESC, va.id DESC`
    )
    .all();
  ok(res, rows);
});

app.post("/api/assignments", (req, res) => {
  const p = req.body || {};
  if (!p.vehicleId || !p.employeeId || !p.startDate) {
    return fail(res, 400, "vehicleId, employeeId and startDate are required");
  }

  const trx = db.transaction((payload) => {
    db.prepare(
      "UPDATE vehicle_assignments SET end_date = ? WHERE vehicle_id = ? AND end_date IS NULL"
    ).run(payload.startDate, payload.vehicleId);

    db.prepare(
      "UPDATE vehicle_assignments SET end_date = ? WHERE employee_id = ? AND end_date IS NULL"
    ).run(payload.startDate, payload.employeeId);

    return db
      .prepare(
        `INSERT INTO vehicle_assignments (vehicle_id, employee_id, start_date, end_date, notes)
         VALUES (?, ?, ?, NULL, ?)`
      )
      .run(payload.vehicleId, payload.employeeId, payload.startDate, payload.notes || null);
  });

  const result = trx(p);
  ok(res, db.prepare("SELECT * FROM vehicle_assignments WHERE id = ?").get(result.lastInsertRowid));
});

app.put("/api/assignments/:id", (req, res) => {
  const id = req.params.id;
  const existing = db.prepare("SELECT * FROM vehicle_assignments WHERE id = ?").get(id);
  if (!existing) return fail(res, 404, "Assignment not found");
  const p = req.body || {};

  db.prepare(
    `UPDATE vehicle_assignments SET
      start_date = ?,
      end_date = ?,
      notes = ?
    WHERE id = ?`
  ).run(
    p.startDate ?? existing.start_date,
    p.endDate ?? existing.end_date,
    p.notes ?? existing.notes,
    id
  );

  ok(res, db.prepare("SELECT * FROM vehicle_assignments WHERE id = ?").get(id));
});

app.delete("/api/assignments/:id", (req, res) => {
  const result = db.prepare("DELETE FROM vehicle_assignments WHERE id = ?").run(req.params.id);
  if (result.changes === 0) return fail(res, 404, "Assignment not found");
  ok(res, { deleted: true });
});

app.delete("/api/assignments/current/employee/:employeeId", (req, res) => {
  const employeeId = req.params.employeeId;
  const result = db
    .prepare(
      "UPDATE vehicle_assignments SET end_date = DATE('now') WHERE employee_id = ? AND end_date IS NULL"
    )
    .run(employeeId);
  ok(res, { cleared: result.changes > 0, changes: result.changes });
});

app.get("/api/fines", (req, res) => {
  const rows = db
    .prepare(
      `SELECT f.*, v.license_plate,
              COALESCE(re.first_name || ' ' || re.last_name, e.first_name || ' ' || e.last_name, NULL) AS employee_name,
              COALESCE(f.responsible_employee_id, f.employee_id, va.employee_id) AS responsible_employee_id,
              va.start_date AS assignment_start_date,
              va.end_date AS assignment_end_date
       FROM fines f
       JOIN vehicles v ON v.id = f.vehicle_id
       LEFT JOIN employees e ON e.id = f.employee_id
       LEFT JOIN vehicle_assignments va ON va.id = f.assignment_id
       LEFT JOIN employees re ON re.id = COALESCE(f.responsible_employee_id, f.employee_id, va.employee_id)
       ORDER BY DATE(f.issue_date) DESC`
    )
    .all();
  ok(res, rows);
});

app.post("/api/fines", (req, res) => {
  const p = req.body || {};
  const required = ["vehicleId", "issueDate", "reason", "amount"];
  for (const field of required) {
    if (p[field] === undefined || p[field] === null || p[field] === "") {
      return fail(res, 400, `${field} is required`);
    }
  }

  const vehicle = db.prepare("SELECT id FROM vehicles WHERE id = ?").get(p.vehicleId);
  if (!vehicle) return fail(res, 404, "Vehicle not found");

  const responsibility = resolveFineResponsibility(p.vehicleId, p.issueDate);
  const responsibleEmployeeId =
    p.responsibleEmployeeId || p.employeeId || (responsibility ? responsibility.employee_id : null);
  const assignmentId = p.assignmentId || (responsibility ? responsibility.assignment_id : null);

  const result = db
    .prepare(
      `INSERT INTO fines (
        vehicle_id,
        employee_id,
        responsible_employee_id,
        assignment_id,
        issue_date,
        reason,
        amount,
        status,
        due_date,
        paid_date
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      p.vehicleId,
      p.employeeId || null,
      responsibleEmployeeId,
      assignmentId,
      p.issueDate,
      p.reason,
      p.amount,
      p.status || "Open",
      p.dueDate || null,
      p.paidDate || null
    );

  const created = db
    .prepare(
      `SELECT f.*, v.license_plate,
              COALESCE(re.first_name || ' ' || re.last_name, NULL) AS employee_name,
              va.start_date AS assignment_start_date,
              va.end_date AS assignment_end_date
       FROM fines f
       JOIN vehicles v ON v.id = f.vehicle_id
       LEFT JOIN vehicle_assignments va ON va.id = f.assignment_id
       LEFT JOIN employees re ON re.id = f.responsible_employee_id
       WHERE f.id = ?`
    )
    .get(result.lastInsertRowid);

  ok(res, created);
});

app.put("/api/fines/:id", (req, res) => {
  const id = req.params.id;
  const existing = db.prepare("SELECT * FROM fines WHERE id = ?").get(id);
  if (!existing) return fail(res, 404, "Fine not found");

  const p = req.body || {};
  const nextIssueDate = p.issueDate ?? existing.issue_date;
  const nextVehicleId = p.vehicleId ?? existing.vehicle_id;
  const resolved = resolveFineResponsibility(nextVehicleId, nextIssueDate);

  const nextAssignmentId =
    p.assignmentId ?? existing.assignment_id ?? (resolved ? resolved.assignment_id : null);
  const nextResponsibleEmployeeId =
    p.responsibleEmployeeId ??
    existing.responsible_employee_id ??
    p.employeeId ??
    existing.employee_id ??
    (resolved ? resolved.employee_id : null);

  db.prepare(
    `UPDATE fines SET
      vehicle_id = ?,
      employee_id = ?,
      responsible_employee_id = ?,
      assignment_id = ?,
      issue_date = ?,
      reason = ?,
      amount = ?,
      status = ?,
      due_date = ?,
      paid_date = ?
     WHERE id = ?`
  ).run(
    nextVehicleId,
    p.employeeId ?? existing.employee_id,
    nextResponsibleEmployeeId,
    nextAssignmentId,
    nextIssueDate,
    p.reason ?? existing.reason,
    p.amount ?? existing.amount,
    p.status ?? existing.status,
    p.dueDate ?? existing.due_date,
    p.paidDate ?? existing.paid_date,
    id
  );

  const updated = db
    .prepare(
      `SELECT f.*, v.license_plate,
              COALESCE(re.first_name || ' ' || re.last_name, NULL) AS employee_name,
              va.start_date AS assignment_start_date,
              va.end_date AS assignment_end_date
       FROM fines f
       JOIN vehicles v ON v.id = f.vehicle_id
       LEFT JOIN vehicle_assignments va ON va.id = f.assignment_id
       LEFT JOIN employees re ON re.id = f.responsible_employee_id
       WHERE f.id = ?`
    )
    .get(id);
  ok(res, updated);
});

app.delete("/api/fines/:id", (req, res) => {
  const result = db.prepare("DELETE FROM fines WHERE id = ?").run(req.params.id);
  if (result.changes === 0) return fail(res, 404, "Fine not found");
  ok(res, { deleted: true });
});

app.get("/api/insurance", (req, res) => {
  const rows = db
    .prepare(
      `SELECT i.*, v.license_plate, v.make, v.model
       FROM insurance_policies i
       JOIN vehicles v ON v.id = i.vehicle_id
       ORDER BY DATE(i.expiry_date) ASC, i.id DESC`
    )
    .all();
  ok(res, rows);
});

app.post("/api/insurance", (req, res) => {
  const p = req.body || {};
  const required = ["vehicleId", "provider", "policyNumber", "expiryDate"];
  for (const field of required) {
    if (!p[field]) return fail(res, 400, `${field} is required`);
  }

  const status = p.status || computeTuvStatus(p.expiryDate);
  const result = db
    .prepare(
      `INSERT INTO insurance_policies (vehicle_id, provider, policy_number, coverage_type, start_date, expiry_date, annual_premium, status, photo_url)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      p.vehicleId,
      p.provider,
      p.policyNumber,
      p.coverageType || null,
      p.startDate || null,
      p.expiryDate,
      p.annualPremium || null,
      status,
      p.photoUrl || null
    );

  ok(res, db.prepare("SELECT * FROM insurance_policies WHERE id = ?").get(result.lastInsertRowid));
});

app.put("/api/insurance/:id", (req, res) => {
  const id = req.params.id;
  const existing = db.prepare("SELECT * FROM insurance_policies WHERE id = ?").get(id);
  if (!existing) return fail(res, 404, "Insurance policy not found");

  const p = req.body || {};
  const nextExpiry = p.expiryDate ?? existing.expiry_date;
  const nextStatus = p.status || computeTuvStatus(nextExpiry);
  db.prepare(
    `UPDATE insurance_policies SET
      vehicle_id = ?,
      provider = ?,
      policy_number = ?,
      coverage_type = ?,
      start_date = ?,
      expiry_date = ?,
      annual_premium = ?,
      status = ?,
      photo_url = ?
    WHERE id = ?`
  ).run(
    p.vehicleId ?? existing.vehicle_id,
    p.provider ?? existing.provider,
    p.policyNumber ?? existing.policy_number,
    p.coverageType ?? existing.coverage_type,
    p.startDate ?? existing.start_date,
    nextExpiry,
    p.annualPremium ?? existing.annual_premium,
    nextStatus,
    p.photoUrl ?? existing.photo_url,
    id
  );

  ok(res, db.prepare("SELECT * FROM insurance_policies WHERE id = ?").get(id));
});

app.delete("/api/insurance/:id", (req, res) => {
  const result = db.prepare("DELETE FROM insurance_policies WHERE id = ?").run(req.params.id);
  if (result.changes === 0) return fail(res, 404, "Insurance policy not found");
  ok(res, { deleted: true });
});

app.get("/api/alerts", (req, res) => {
  const rows = db.prepare("SELECT * FROM vw_upcoming_alerts ORDER BY alert_type").all();
  ok(res, rows);
});

app.get("/api/reports/dashboard", (req, res) => {
  const summary = db.prepare("SELECT * FROM vw_fleet_summary").get();
  const expenseByCategory = db
    .prepare("SELECT * FROM vw_expense_by_category ORDER BY total_amount DESC")
    .all();
  const topVehicles = db
    .prepare(
      "SELECT * FROM vw_expense_by_vehicle ORDER BY total_expenses DESC LIMIT 10"
    )
    .all();

  ok(res, {
    summary,
    expenseByCategory,
    topVehicles,
  });
});

app.get("/api/reports/tuv", (req, res) => {
  const rows = db
    .prepare(
      `SELECT * FROM vw_vehicle_tuv_status
       ORDER BY
         CASE tuv_status WHEN 'Expired' THEN 1 WHEN 'Expiring Soon' THEN 2 ELSE 3 END,
         days_remaining ASC`
    )
    .all();
  ok(res, rows);
});

app.get("/api/reports/services", (req, res) => {
  const rows = db
    .prepare(
      `SELECT * FROM vw_vehicle_service_status
       ORDER BY CASE service_status WHEN 'Overdue' THEN 1 WHEN 'Due Soon' THEN 2 ELSE 3 END`
    )
    .all();
  ok(res, rows);
});

app.get("/api/reports/expenses/category", (req, res) => {
  ok(res, db.prepare("SELECT * FROM vw_expense_by_category ORDER BY total_amount DESC").all());
});

app.get("/api/reports/expenses/vehicle", (req, res) => {
  ok(res, db.prepare("SELECT * FROM vw_expense_by_vehicle ORDER BY total_expenses DESC").all());
});

app.get("/api/reports/driver-fines", (req, res) => {
  ok(res, db.prepare("SELECT * FROM vw_driver_fines ORDER BY total_fine_amount DESC").all());
});

app.get("/api/reports/fine-responsibility", (req, res) => {
  const rows = db
    .prepare(
      `SELECT fr.id AS fine_id,
              fr.vehicle_id,
              fr.license_plate,
              v.make,
              v.model,
              fr.issue_date,
              fr.reason,
              fr.amount,
              fr.status,
              fr.due_date,
              fr.paid_date,
              fr.assignment_id,
              fr.responsible_employee_id,
              fr.responsible_employee_name,
              fr.assignment_start_date,
              fr.assignment_end_date,
              CASE
                WHEN fr.assignment_start_date IS NULL THEN 'No assignment found at fine date'
                ELSE 'Assigned driver is responsible at fine date'
              END AS responsibility_note
       FROM vw_fine_responsibility fr
       JOIN vehicles v ON v.id = fr.vehicle_id
       ORDER BY DATE(fr.issue_date) DESC, fr.id DESC`
    )
    .all();
  ok(res, rows);
});

app.get("/api/reports/vehicle/:id", (req, res) => {
  const id = req.params.id;
  const vehicle = db.prepare("SELECT * FROM vehicles WHERE id = ?").get(id);
  if (!vehicle) return fail(res, 404, "Vehicle not found");

  const inspections = db
    .prepare("SELECT * FROM inspections WHERE vehicle_id = ? ORDER BY inspection_date DESC")
    .all(id);
  const services = db
    .prepare("SELECT * FROM services WHERE vehicle_id = ? ORDER BY COALESCE(service_date, created_at) DESC")
    .all(id);
  const expenses = db
    .prepare("SELECT * FROM expenses WHERE vehicle_id = ? ORDER BY expense_date DESC")
    .all(id);
  const assignments = db
    .prepare(
      `SELECT va.*, e.first_name || ' ' || e.last_name AS employee_name
       FROM vehicle_assignments va
       JOIN employees e ON e.id = va.employee_id
       WHERE va.vehicle_id = ?
       ORDER BY va.start_date DESC`
    )
    .all(id);

  ok(res, {
    vehicle: toVehicleRow(vehicle),
    inspections,
    services,
    expenses,
    assignments,
  });
});

app.get("/api/reports/enterprise", (req, res) => {
  const summary = db.prepare("SELECT * FROM vw_fleet_summary").get();
  const tuv = db
    .prepare("SELECT * FROM vw_vehicle_tuv_status ORDER BY CASE tuv_status WHEN 'Expired' THEN 1 WHEN 'Expiring Soon' THEN 2 ELSE 3 END, days_remaining ASC")
    .all();
  const service = db
    .prepare("SELECT * FROM vw_vehicle_service_status ORDER BY CASE service_status WHEN 'Overdue' THEN 1 WHEN 'Due Soon' THEN 2 ELSE 3 END")
    .all();
  const expenseByCategory = db.prepare("SELECT * FROM vw_expense_by_category ORDER BY total_amount DESC").all();
  const expenseByVehicle = db.prepare("SELECT * FROM vw_expense_by_vehicle ORDER BY total_expenses DESC").all();
  const driverFines = db.prepare("SELECT * FROM vw_driver_fines ORDER BY total_fine_amount DESC").all();
  const assignments = db
    .prepare(
      `SELECT v.license_plate, e.first_name || ' ' || e.last_name AS employee_name, va.start_date
       FROM vehicle_assignments va
       JOIN vehicles v ON v.id = va.vehicle_id
       JOIN employees e ON e.id = va.employee_id
       WHERE va.end_date IS NULL
       ORDER BY va.start_date DESC`
    )
    .all();

  ok(res, {
    summary,
    tuv,
    service,
    expenseByCategory,
    expenseByVehicle,
    driverFines,
    assignments,
  });
});

app.get("/api/lookups/service-centers", (req, res) => {
  ok(res, db.prepare("SELECT * FROM service_centers ORDER BY name").all());
});

app.post("/api/service-centers", (req, res) => {
  const p = req.body || {};
  if (!p.name) return fail(res, 400, "name is required");
  const result = db
    .prepare(
      `INSERT INTO service_centers (name, address, contact_name, phone, email, specializations, photo_url)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      p.name,
      p.address || null,
      p.contactName || null,
      p.phone || null,
      p.email || null,
      p.specializations || null,
      p.photoUrl || p.photo_url || null
    );
  ok(res, db.prepare("SELECT * FROM service_centers WHERE id = ?").get(result.lastInsertRowid));
});

app.put("/api/service-centers/:id", (req, res) => {
  const id = req.params.id;
  const existing = db.prepare("SELECT * FROM service_centers WHERE id = ?").get(id);
  if (!existing) return fail(res, 404, "Service center not found");
  const p = req.body || {};
  db.prepare(
    `UPDATE service_centers SET
      name = ?,
      address = ?,
      contact_name = ?,
      phone = ?,
      email = ?,
      specializations = ?,
      photo_url = ?
    WHERE id = ?`
  ).run(
    p.name ?? existing.name,
    p.address ?? existing.address,
    p.contactName ?? existing.contact_name,
    p.phone ?? existing.phone,
    p.email ?? existing.email,
    p.specializations ?? existing.specializations,
    p.photoUrl ?? p.photo_url ?? existing.photo_url,
    id
  );
  ok(res, db.prepare("SELECT * FROM service_centers WHERE id = ?").get(id));
});

app.delete("/api/service-centers/:id", (req, res) => {
  const result = db.prepare("DELETE FROM service_centers WHERE id = ?").run(req.params.id);
  if (result.changes === 0) return fail(res, 404, "Service center not found");
  ok(res, { deleted: true });
});

app.get("/api/lookups/resellers", (req, res) => {
  ok(res, db.prepare("SELECT * FROM resellers ORDER BY name").all());
});

app.post("/api/resellers", (req, res) => {
  const p = req.body || {};
  if (!p.name) return fail(res, 400, "name is required");
  const result = db
    .prepare(
      `INSERT INTO resellers (name, address, contact_name, phone, email, photo_url)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
    .run(p.name, p.address || null, p.contactName || null, p.phone || null, p.email || null, p.photoUrl || null);
  ok(res, db.prepare("SELECT * FROM resellers WHERE id = ?").get(result.lastInsertRowid));
});

app.put("/api/resellers/:id", (req, res) => {
  const id = req.params.id;
  const existing = db.prepare("SELECT * FROM resellers WHERE id = ?").get(id);
  if (!existing) return fail(res, 404, "Reseller not found");
  const p = req.body || {};
  db.prepare(
    `UPDATE resellers SET
      name = ?,
      address = ?,
      contact_name = ?,
      phone = ?,
      email = ?,
      photo_url = ?
    WHERE id = ?`
  ).run(
    p.name ?? existing.name,
    p.address ?? existing.address,
    p.contactName ?? existing.contact_name,
    p.phone ?? existing.phone,
    p.email ?? existing.email,
    p.photoUrl ?? existing.photo_url,
    id
  );
  ok(res, db.prepare("SELECT * FROM resellers WHERE id = ?").get(id));
});

app.delete("/api/resellers/:id", (req, res) => {
  const result = db.prepare("DELETE FROM resellers WHERE id = ?").run(req.params.id);
  if (result.changes === 0) return fail(res, 404, "Reseller not found");
  ok(res, { deleted: true });
});

app.get("/api/lookups/vehicles", (req, res) => {
  ok(
    res,
    db
      .prepare("SELECT id, license_plate, make, model FROM vehicles ORDER BY license_plate")
      .all()
  );
});

app.get("/api/lookups/employees", (req, res) => {
  ok(
    res,
    db
      .prepare(
        "SELECT id, employee_code, first_name, last_name FROM employees WHERE is_active = 1 ORDER BY first_name, last_name"
      )
      .all()
  );
});

app.get("/", (req, res) => {
  res.sendFile(path.join(staticRoot, "login.html"));
});

app.use((error, req, res, next) => {
  console.error(error);
  fail(res, 500, error.message || "Internal server error");
});

if (require.main === module) {
  const server = app.listen(port, () => {
    console.log(`Vehicle Fleet backend running on http://localhost:${port}`);
  });

  server.on("error", (error) => {
    if (error && error.code === "EADDRINUSE") {
      console.log(`Port ${port} is already in use. Backend is likely already running.`);
      console.log(`Use http://localhost:${port}/api/health to verify service status.`);
      process.exit(0);
      return;
    }

    console.error("Server startup failed:", error);
    process.exit(1);
  });
}

module.exports = app;
