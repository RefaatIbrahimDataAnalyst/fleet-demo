INSERT INTO roles (name, description) VALUES
('Admin', 'Full system access'),
('Manager', 'View dashboards and reports'),
('Data Entry', 'Manage vehicles and records'),
('Driver', 'View assigned vehicle and report issues');

INSERT INTO users (username, password, full_name, email, role_id) VALUES
('admin', 'admin123', 'Refaat Ibrahim', 'admin@alaafleet.de', 1),
('manager', 'manager123', 'Ahmed Aladin', 'manager@alaafleet.de', 2),
('dataentry', 'data123', 'Lisa Wagner', 'data@alaafleet.de', 3),
('fahrer', 'fahrer123', 'Max Mustermann', 'driver@alaafleet.de', 4);

INSERT INTO employees (employee_code, first_name, last_name, phone, email, role_name, department, location) VALUES
('EMP-001', 'Jonas', 'Schmidt', '+49 711 111001', 'j.schmidt@alaafleet.de', 'Technician', 'Field Ops', 'Stuttgart'),
('EMP-002', 'Sarah', 'Lehmann', '+49 711 111002', 's.lehmann@alaafleet.de', 'Office Staff', 'Office', 'Stuttgart'),
('EMP-003', 'Michael', 'Weber', '+49 711 111003', 'm.weber@alaafleet.de', 'Technician', 'Field Ops', 'Stuttgart'),
('EMP-004', 'Andreas', 'Kraft', '+49 711 111004', 'a.kraft@alaafleet.de', 'Technician', 'Field Ops', 'Stuttgart'),
('EMP-005', 'Max', 'Mustermann', '+49 711 111005', 'max@alaafleet.de', 'Driver', 'Field Ops', 'Stuttgart'),
('EMP-006', 'Ahmed', 'Aladin', '+49 711 111006', 'ahmed@alaafleet.de', 'Manager', 'Management', 'Stuttgart');

INSERT INTO service_centers (name, address, contact_name, phone, email, specializations) VALUES
('Mercedes Service Partner Stuttgart', 'Stuttgart Mitte', 'Thomas Bauer', '+49 711 222001', 'service@mb-partner.de', 'Mercedes, Diagnostics, Brakes'),
('VW Zentrum Stuttgart', 'Stuttgart West', 'Nina Hoffmann', '+49 711 222002', 'service@vw-zentrum.de', 'VW, Oil Change, Tire Service'),
('TUV Sud Stuttgart', 'Stuttgart Nord', 'M. Keller', '+49 711 222003', 'bookings@tuvsud.de', 'TUV, MOT, Safety Checks');

INSERT INTO resellers (name, address, contact_name, phone, email) VALUES
('Stuttgart Autohaus GmbH', 'Stuttgart East', 'Peter Lang', '+49 711 333001', 'sales@autohaus.de'),
('German Fleet Cars AG', 'Munich', 'Julia Weiss', '+49 89 333002', 'fleet@gfcars.de');

INSERT INTO vehicles (vehicle_code, license_plate, make, model, brand, production_year, color, gear_type, fuel_type, tyre_type, last_oil_change_date, last_oil_change_km, next_oil_change_date, next_oil_change_km, vin, mileage, status, purchase_date, purchase_price, reseller_id) VALUES
('VH-001', 'B-FM 1024', 'Volkswagen', 'Golf VIII GTE', 'VW', 2022, 'Blue', 'Automatic', 'Hybrid', 'Summer', '2024-03-05', 24000, '2024-10-05', 34000, 'WVGZZZ1TZ00000001', 24512, 'Active', '2022-05-15', 38900, 1),
('VH-002', 'HH-QX 500', 'BMW', '530d xDrive', 'BMW', 2021, 'Black', 'Automatic', 'Diesel', 'Winter', '2023-09-15', 102500, '2024-05-15', 117500, 'WBA5V310000000002', 112890, 'In Service', '2021-03-12', 52000, 2),
('VH-003', 'M-FM 789', 'Mercedes', 'Sprinter', 'Mercedes-Benz', 2020, 'White', 'Normal', 'Diesel', 'All Seasons', '2023-06-10', 41000, '2024-02-10', 51000, 'W1N90765000000003', 45200, 'Out of Service', '2020-08-01', 41000, 1),
('VH-004', 'S-FM 4412', 'Audi', 'A4 Avant', 'Audi', 2023, 'Gray', 'Automatic', 'Benzin', 'Summer', '2024-01-20', 7200, '2024-09-20', 17200, 'TRUZZZF8000000004', 8420, 'Active', '2023-07-08', 44500, 2),
('VH-005', 'K-FM 202', 'Land Rover', 'Defender', 'Land Rover', 2022, 'Green', 'Automatic', 'Diesel', 'All Seasons', '2023-11-20', 15500, '2024-11-20', 25500, 'SALGA2BE000000005', 15680, 'Active', '2022-11-11', 61000, 2),
('VH-006', 'S-AA 1234', 'Mercedes-Benz', 'E 300', 'Mercedes-Benz', 2022, 'Silver', 'Automatic', 'Hybrid', 'Summer', '2024-01-12', 44100, '2025-01-12', 54100, 'W1234567890ABCDE6', 45230, 'Active', '2022-05-15', 56000, 1),
('VH-007', 'B-AD 1055', 'Mercedes', 'Vito', 'Mercedes-Benz', 2021, 'White', 'Normal', 'Diesel', 'Winter', '2023-10-01', 89000, '2024-06-01', 99000, 'WDF44760300000007', 98700, 'Active', '2021-02-20', 42000, 1),
('VH-008', 'B-AD 2024', 'Volkswagen', 'Transporter', 'VW', 2019, 'White', 'Normal', 'Diesel', 'All Seasons', '2024-02-01', 142500, '2024-08-01', 150000, 'WV1ZZZ7HZ00000008', 143000, 'Active', '2019-06-17', 33000, 2);

INSERT INTO vehicle_assignments (vehicle_id, employee_id, start_date, end_date, notes) VALUES
(1, 1, '2023-01-10', NULL, 'Primary vehicle for Jonas'),
(2, 2, '2023-07-01', NULL, 'Office trips'),
(4, 3, '2024-01-01', NULL, 'Field assignments'),
(5, 4, '2023-05-20', NULL, 'Field assignments'),
(6, 5, '2023-11-01', NULL, 'Driver assignment'),
(3, 1, '2022-01-01', '2023-01-09', 'Previous assignment ended');

INSERT INTO inspections (vehicle_id, inspection_type, inspection_date, expiry_date, status, notes) VALUES
(1, 'TUV', '2023-05-01', '2025-05-01', 'Valid', 'Passed'),
(2, 'TUV', '2022-03-10', '2024-03-10', 'Expired', 'Overdue'),
(3, 'TUV', '2021-12-01', '2023-12-01', 'Expired', 'Overdue'),
(4, 'TUV', '2024-08-01', '2026-08-01', 'Valid', 'Passed'),
(5, 'TUV', '2023-11-01', '2025-11-01', 'Valid', 'Passed'),
(6, 'TUV', '2023-05-15', '2025-05-15', 'Expiring Soon', 'Due in 2 months'),
(7, 'TUV', '2022-02-20', '2024-02-20', 'Expired', 'Urgent'),
(8, 'TUV', '2021-02-05', '2023-02-05', 'Expired', 'Urgent');

INSERT INTO services (vehicle_id, service_center_id, service_type, service_date, mileage_at_service, cost, next_service_date, next_service_mileage, status, notes) VALUES
(6, 1, 'Major Inspection', '2024-01-12', 44100, 1850, '2025-01-12', 54100, 'Completed', 'Oil, filters, brake fluid'),
(1, 2, 'Oil Change', '2024-03-05', 24000, 180, '2024-10-05', 34000, 'Completed', 'Routine oil change'),
(4, 2, 'Tire Replacement', '2023-12-15', 8000, 520, '2024-06-15', 16000, 'Completed', 'Winter tires'),
(5, 1, 'Brake Service', '2023-11-20', 15500, 950, '2024-11-20', 25500, 'Completed', 'Front and rear brakes'),
(7, 1, 'Oil Change', NULL, NULL, NULL, '2024-02-15', 95000, 'Pending', 'Overdue service'),
(8, 2, 'General Repair', '2024-02-01', 142500, 1200, '2024-08-01', 150000, 'Completed', 'Cooling system repair');

INSERT INTO insurance_policies (vehicle_id, provider, policy_number, coverage_type, start_date, expiry_date, annual_premium, status) VALUES
(1, 'Allianz', 'VH-9923', 'Full Coverage', '2024-01-01', '2024-12-31', 1240, 'Active'),
(2, 'AXA', 'AX-1120', 'Full Coverage', '2024-01-01', '2024-12-31', 2200, 'Active'),
(3, 'HUK-Coburg', 'HK-8840', 'Liability', '2024-01-01', '2024-12-31', 980, 'Active'),
(4, 'Allianz', 'AL-7744', 'Full Coverage', '2024-01-01', '2024-12-31', 1800, 'Active'),
(5, 'Allianz', 'AL-7755', 'Full Coverage', '2024-01-01', '2024-12-31', 2100, 'Active'),
(6, 'Allianz', 'AL-9901', 'Full Coverage', '2024-01-01', '2024-12-31', 6000, 'Active'),
(7, 'AXA', 'AX-4422', 'Commercial', '2024-01-01', '2024-12-31', 1440, 'Active'),
(8, 'HUK-Coburg', 'HK-2211', 'Commercial', '2024-01-01', '2024-12-31', 1300, 'Active');

INSERT INTO expenses (vehicle_id, employee_id, expense_date, category, description, amount, reference_id) VALUES
(6, 5, '2024-01-12', 'Service', 'Major inspection and maintenance', 1850, 1),
(6, 5, '2024-01-01', 'Insurance', 'Annual insurance premium', 6000, 6),
(2, 2, '2024-01-05', 'Fine', 'Parking violation Hamburg', 85, 1),
(1, 1, '2024-03-05', 'Service', 'Oil change', 180, 2),
(4, 3, '2023-12-15', 'Service', 'Tire replacement', 520, 3),
(5, 4, '2023-11-20', 'Repair', 'Brake service', 950, 4),
(1, 1, '2024-02-01', 'Fuel', 'Monthly fuel card', 320, NULL),
(2, 2, '2024-02-01', 'Fuel', 'Monthly fuel card', 410, NULL),
(7, 1, '2024-02-15', 'Service', 'Scheduled oil change', 220, 5);

INSERT INTO fines (vehicle_id, employee_id, issue_date, reason, amount, status, due_date, paid_date) VALUES
(2, 2, '2024-01-05', 'Parking in restricted area', 85, 'Open', '2024-02-05', NULL),
(1, 1, '2023-12-15', 'Speeding (+21 km/h)', 210, 'Paid', '2024-01-15', '2024-01-10'),
(3, NULL, '2023-11-01', 'No parking zone', 35, 'Open', '2023-12-01', NULL);

INSERT INTO appointments (vehicle_id, appointment_type, appointment_date, service_center_id, status, notes) VALUES
(7, 'Service', '2024-03-20', 1, 'Scheduled', 'Urgent oil change'),
(2, 'Inspection', '2024-03-25', 3, 'Scheduled', 'Overdue TUV'),
(8, 'Inspection', '2024-03-18', 3, 'Scheduled', 'Critical TUV renewal');

INSERT INTO issue_reports (vehicle_id, employee_id, report_date, issue_type, description, status) VALUES
(7, 1, '2024-02-10', 'Engine', 'Warning light on dashboard', 'Open'),
(3, 3, '2024-01-22', 'Brakes', 'Brake warning signal detected', 'In Progress'),
(8, 4, '2024-02-04', 'Tire', 'Rear tire pressure drop', 'Resolved');

INSERT INTO gps_locations (vehicle_id, latitude, longitude, speed_kmh, recorded_at) VALUES
(1, 48.7758, 9.1829, 45.2, '2026-03-15 10:00:00'),
(2, 48.7790, 9.1700, 0.0,  '2026-03-15 10:00:00'),
(4, 48.7812, 9.1901, 62.4, '2026-03-15 10:00:00'),
(6, 48.7705, 9.1755, 38.7, '2026-03-15 10:00:00');

INSERT INTO notifications (vehicle_id, employee_id, channel, event_type, message, status, scheduled_for) VALUES
(7, 1, 'WhatsApp', 'Service Due', 'Oil change overdue for B-AD 1055', 'Pending', '2026-03-16 08:00:00'),
(2, 2, 'Email', 'TUV Expired', 'TUV expired for HH-QX 500', 'Pending', '2026-03-16 09:00:00'),
(8, 4, 'SMS', 'TUV Expired', 'TUV expired for B-AD 2024', 'Pending', '2026-03-16 09:30:00');

INSERT INTO audit_logs (user_id, action, entity_name, entity_id, metadata) VALUES
(1, 'CREATE', 'vehicles', 8, '{"source":"seed"}'),
(1, 'CREATE', 'employees', 6, '{"source":"seed"}');
