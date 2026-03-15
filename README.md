# Vehicle-Fleet-Project
Frontend Demo 

# Dashboard
<img width="2021" height="1177" alt="dashboard" src="https://github.com/user-attachments/assets/cb55e0c0-aa69-44b1-8f44-3435e0c70586" />



    
# Fleet Manager
<img width="2007" height="1178" alt="fleet_manager" src="https://github.com/user-attachments/assets/74b29f27-4226-4d2d-8455-47cffa64f2fb" />



    
# Car Detail Page
<img width="2026" height="1202" alt="car_detail" src="https://github.com/user-attachments/assets/8811fbc9-77d4-411b-a05c-bcb692b4da98" />

**PRODUCT REQUIREMENTS DOCUMENT**

**Vehicle Fleet Management System**

Alaa Ad-Din Telecommunication

Stuttgart, Germany

| **Version:**       | 1.0              |
| ------------------ | ---------------- |
| **Date:**          | February 6, 2026 |
| **Product Owner:** | Refaat Ibrahim   |
| **Status:**        | Draft            |

**  
1\. Project Overview**

| **Project Name**       | Vehicle Fleet Management System (Fuhrpark)    |
| ---------------------- | --------------------------------------------- |
| **Company**            | Alaa Ad-Din Telecommunication                 |
| **Location**           | Stuttgart, Germany                            |
| **Product Owner**      | Refaat Ibrahim                                |
| **Stakeholder**        | Ahmed Aladin (Manager)                        |
| **Current Fleet Size** | ~69 vehicles                                  |
| **Total Employees**    | ~10 office staff + ~69 field technicians      |
| **Project Type**       | Internal enterprise fleet management platform |

**  
1.1 Background**

**Alaa Ad-Din Telecommunication is a German telecommunications company based in Stuttgart that deploys fiber optic internet to residential clients. The company operates a fleet of approximately 69 vehicles assigned to field technicians who install fiber optics at client locations across Germany, often traveling 20 to 200+ kilometers from the headquarters.**

**Currently, vehicle data is managed through a combination of paper protocols, scattered Excel files, and a third-party GPS tracking platform (RouteControl). There is no centralized system to manage vehicle information, maintenance schedules, inspections, expenses, or driver assignments. The company needs a comprehensive, scalable fleet management platform to consolidate all vehicle-related operations.**

**1.2 Problem Statement**

- No centralized system for vehicle and driver data management
- Vehicle inspection (TUV/MOT) and service schedules are tracked manually with risk of missed deadlines
- No automated alerts for upcoming inspections, oil changes, or tire replacements
- Expense tracking for services, fines, and repairs is fragmented across multiple sources
- Management lacks quick reporting capability to view fleet status at a glance
- Field technicians have no way to digitally report vehicle issues or incidents

**1.3 Project Goals**

- Build a centralized web-based fleet management platform for all vehicle operations
- Provide real-time dashboards and reports for management oversight
- Automate alerts and notifications for inspections, services, and insurance renewals
- Enable mobile access for field technicians to report issues and view assignments
- Integrate with existing RouteControl GPS tracking API for live vehicle location data
- Design for scalability to support future growth (1,000+ vehicles, 2,000+ employees)

**2\. Users and Roles**

**The system will support role-based access control (RBAC) with the following user roles:**

| **Role**                | **Users**               | **Permissions**                                                                        |
| ----------------------- | ----------------------- | -------------------------------------------------------------------------------------- |
| **Admin**               | IT Department (Refaat)  | Full system access: manage all data, users, roles, settings, reports, and integrations |
| **Manager**             | Ahmed Aladin            | View dashboards, generate reports, view all vehicles and employees, receive alerts     |
| **Data Entry**          | Office staff (~10)      | Add/edit vehicle records, log services, enter expenses, manage appointments            |
| **Driver / Technician** | Field technicians (~69) | View assigned vehicle info, report issues with photos, view upcoming service dates     |

**  
3\. Functional Requirements**

**3.1 Vehicle Management**

- Register and maintain detailed vehicle records: Vehicle ID, license plate, make, model, brand, year of production, color, VIN, mileage (kilometer stand)
- Track vehicle status: Active, In Service, Out of Service, Decommissioned
- Record purchase information: date of purchase, reseller/dealer details, purchase price
- Support bulk import of vehicle data from Excel/CSV files
- Maintain a full service and event history for each vehicle

**3.2 Employee and Driver Management**

- Maintain employee records: name, ID, contact info, role, department, location
- Assign vehicles to employees/drivers (many-to-one relationship: one employee can be assigned one vehicle at a time; vehicles can be reassigned over time)
- Track assignment history: which driver had which vehicle and when

**3.3 TUV / MOT (Technical Inspection)**

- Record TUV inspection dates and expiry (every 2 years in Germany)
- Visual status indicators: Valid (green), Expiring Soon (amber), Expired (red)
- Configurable alert thresholds: e.g., 1 month, 2 months before expiry
- Automated notifications via Email, SMS, and WhatsApp when inspection is due
- Appointment booking functionality for upcoming inspections

**3.4 Service and Maintenance Tracking**

- Log all service events: oil change, tire replacement, brake service, general repair, etc.
- Record service details: date, mileage at service, service center, cost, next service due
- Mileage-based alerts: e.g., next oil change due at 45,000 km (current: 40,000 km)
- Time-based alerts: e.g., tire check every 6 months
- Track which service center performed each service

**3.5 Service Centers and Resellers**

- Maintain a directory of service centers: name, address, contact, specializations
- Maintain a directory of vehicle resellers/dealers: name, address, contact
- Link service events and vehicle purchases to specific centers/dealers

**3.6 Insurance and Legal Affairs**

- Track insurance policies per vehicle: provider, policy number, coverage type, expiry date
- Vehicle registration details and legal compliance records
- Alert notifications for insurance renewal deadlines

**3.7 Expenses and Financial Tracking**

- Record all vehicle-related expenses: services, repairs, fuel, insurance premiums
- Track traffic fines and penalties per vehicle/driver
- Categorize expenses by type for financial reporting
- Generate expense summaries per vehicle, per driver, or across the fleet

**3.8 GPS Tracking Integration**

- Integrate with RouteControl API (track.routecontrol.de) for live vehicle tracking
- Display vehicle locations on an interactive map within the application
- Color-coded markers based on vehicle status (Valid, Expiring, Expired)
- Future: option to implement proprietary GPS tracking with 3G/4G hardware devices

**3.9 Reporting and Dashboards**

- Executive dashboard: total vehicles, status distribution (valid/expiring/expired), upcoming services
- Generate PDF reports per vehicle with full history: services, inspections, assignments, expenses
- Generate Excel export of fleet data for management review
- Fleet-wide summary reports with filtering by date range, vehicle, driver, status
- Include company branding (logo, address, tax ID) on all generated reports

**3.10 Notifications and Alerts**

- Multi-channel notifications: Email, SMS, WhatsApp
- Configurable alert rules per event type (TUV expiry, service due, insurance renewal)
- Dashboard pop-up warnings for critical items
- Appointment reminders: e.g., 1 day before scheduled service

**3.11 Mobile Access for Technicians**

- Responsive web application or dedicated mobile app for field technicians
- Report vehicle problems: description, photos, location
- View assigned vehicle details and upcoming service schedule
- Receive push notifications for important alerts

**3.12 Authentication and Authorization**

- Secure login with username and password
- Role-based access control (Admin, Manager, Data Entry, Driver)
- Password recovery via WhatsApp or email
- Future: integration with Active Directory (Windows Server 2025 / Synology NAS)

**4\. Non-Functional Requirements**

| **Category**        | **Requirement**                                                                                |
| ------------------- | ---------------------------------------------------------------------------------------------- |
| **Scalability**     | Support growth from 69 to 1,000+ vehicles and 2,000+ employees without performance degradation |
| **Performance**     | Dashboard and reports should load within 3 seconds. Real-time GPS updates within 10 seconds.   |
| **Availability**    | 99.5% uptime during business hours (Mon-Sat 07:00-20:00 CET)                                   |
| **Security**        | HTTPS, encrypted passwords, role-based access, audit logging, GDPR compliance                  |
| **Localization**    | German as primary language; English as secondary. Support for EUR currency.                    |
| **Data Backup**     | Daily automated backups to Synology NAS. Point-in-time recovery capability.                    |
| **Browser Support** | Chrome, Firefox, Edge (latest versions). Responsive design for mobile browsers.                |
| **Maintainability** | Clean architecture, comprehensive documentation, CI/CD pipeline for deployments                |

**  
5\. User Stories**

| **ID**    | **Role**   | **Action**                                     | **Benefit**                             | **Priority** |
| --------- | ---------- | ---------------------------------------------- | --------------------------------------- | ------------ |
| **US-01** | Admin      | Add, edit, and delete vehicle records          | Keep fleet data accurate and current    | **High**     |
| **US-02** | Admin      | Assign and reassign vehicles to employees      | Track vehicle-driver relationships      | **High**     |
| **US-03** | Admin      | Manage user accounts and roles                 | Control system access securely          | **High**     |
| **US-04** | Manager    | View a dashboard of all vehicle statuses       | Get a quick fleet health overview       | **High**     |
| **US-05** | Manager    | Generate PDF/Excel reports per vehicle         | Share vehicle history with stakeholders | **High**     |
| **US-06** | Manager    | Receive alerts for expiring TUV inspections    | Prevent legal compliance issues         | **High**     |
| **US-07** | Data Entry | Log service events with date, cost, and center | Maintain accurate service history       | **High**     |
| **US-08** | Data Entry | Record traffic fines and expenses              | Track financial obligations per vehicle | **Medium**   |
| **US-09** | Data Entry | Import vehicle data from Excel/CSV             | Efficiently onboard existing data       | **Medium**   |
| **US-10** | Driver     | View my assigned vehicle details               | Know my vehicle status and schedule     | **Medium**   |
| **US-11** | Driver     | Report a vehicle problem with photos           | Quickly notify office of issues         | **Medium**   |
| **US-12** | Driver     | Receive WhatsApp reminders for services        | Never miss a scheduled appointment      | **Medium**   |
| **US-13** | Admin      | View live GPS locations of all vehicles        | Monitor fleet in real-time              | **Low**      |

---

## Backend + SQL Database (Implemented)

The project now includes a backend API and SQL database under `backend/`.

### Tech Stack

- Backend: Node.js + Express
- Database: SQLite (`better-sqlite3`)
- DB location: `backend/data/fleet.db`
- Schema and views: `backend/sql/schema.sql`
- Seed data: `backend/sql/seed.sql`

### Database Coverage

Implemented tables include:

- `roles`, `users`
- `employees`
- `vehicles`
- `vehicle_assignments`
- `inspections`
- `services`
- `service_centers`
- `resellers`
- `insurance_policies`
- `expenses`
- `fines`
- `appointments`
- `issue_reports`
- `gps_locations`
- `notifications`
- `audit_logs`

Implemented SQL reporting views include:

- `vw_current_vehicle_assignments`
- `vw_vehicle_tuv_status`
- `vw_vehicle_service_status`
- `vw_fleet_summary`
- `vw_expense_by_category`
- `vw_expense_by_vehicle`
- `vw_driver_fines`
- `vw_upcoming_alerts`

### API Coverage

Implemented REST API endpoints include:

- Health: `GET /api/health`
- Auth: `POST /api/auth/login`
- Vehicles: `GET/POST /api/vehicles`, `GET/PUT/DELETE /api/vehicles/:id`
- Employees: `GET/POST /api/employees`
- Services: `GET/POST /api/services`
- Expenses: `GET/POST /api/expenses`
- Fines: `GET /api/fines`
- Alerts: `GET /api/alerts`
- Reports:
	- `GET /api/reports/dashboard`
	- `GET /api/reports/tuv`
	- `GET /api/reports/services`
	- `GET /api/reports/expenses/category`
	- `GET /api/reports/expenses/vehicle`
	- `GET /api/reports/driver-fines`
	- `GET /api/reports/vehicle/:id`
- Lookups:
	- `GET /api/lookups/vehicles`
	- `GET /api/lookups/employees`
	- `GET /api/lookups/service-centers`
	- `GET /api/lookups/resellers`

### Run The Project

1. Install backend dependencies:

```bash
cd backend
npm install
```

2. Start backend server:

```bash
npm start
```

3. Open in browser:

- `http://localhost:3000/login.html`

### Demo Login Credentials

- Admin: `admin / admin123`
- Manager: `manager / manager123`
- Driver: `fahrer / fahrer123`

On first start, database schema and seed data are auto-created.
| **US-14** | Manager    | View expense summaries by vehicle/driver       | Control fleet operating costs           | **Medium**   |
| **US-15** | Admin      | Configure alert thresholds and channels        | Customize notification behavior         | **Low**      |

**  
6\. Data Model (High-Level Entities)**

**The following core entities have been identified. A detailed ERD will be designed during the technical design phase.**

| **Entity**         | **Key Attributes**                                                                                                         |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------- |
| **Vehicle**        | vehicle_id, plate_number, make, model, brand, year, color, VIN, mileage, status, purchase_date, purchase_price             |
| **Employee**       | employee_id, first_name, last_name, phone, email, role, department, hire_date, status                                      |
| **Assignment**     | assignment_id, vehicle_id (FK), employee_id (FK), start_date, end_date, status                                             |
| **TUV Inspection** | inspection_id, vehicle_id (FK), inspection_date, expiry_date, result, inspector, notes                                     |
| **Service Event**  | service_id, vehicle_id (FK), service_type, date, mileage_at_service, cost, service_center_id (FK), next_service_due, notes |
| **Service Center** | center_id, name, address, city, phone, email, specializations                                                              |
| **Reseller**       | reseller_id, name, address, city, phone, email, website                                                                    |
| **Insurance**      | insurance_id, vehicle_id (FK), provider, policy_number, coverage_type, start_date, expiry_date, premium                    |
| **Expense**        | expense_id, vehicle_id (FK), category (service/fine/fuel/insurance), amount, date, description, receipt_ref                |
| **Fine**           | fine_id, vehicle_id (FK), employee_id (FK), date, amount, reason, location, payment_status                                 |
| **Issue Report**   | report_id, vehicle_id (FK), employee_id (FK), date, description, photos, status, resolution                                |
| **Appointment**    | appointment_id, vehicle_id (FK), type (TUV/service), scheduled_date, service_center_id (FK), status, notes                 |
| **User**           | user_id, username, password_hash, role, employee_id (FK), last_login, status                                               |

**  
7\. Proposed Technology Stack**

**The following technology stack is proposed. Final decisions will be made during the technical design phase based on team expertise and project constraints.**

| **Layer**            | **Technology**                               | **Notes**                                                |
| -------------------- | -------------------------------------------- | -------------------------------------------------------- |
| **Frontend**         | React + TypeScript + Tailwind CSS            | Modern, responsive UI; team has existing experience      |
| **Backend**          | Java + Spring Boot                           | Enterprise-grade, scalable REST API                      |
| **Database**         | PostgreSQL                                   | Relational DB for structured fleet data                  |
| **Authentication**   | Spring Security + JWT                        | Future Active Directory integration                      |
| **GPS Integration**  | RouteControl API                             | Existing license; future option for proprietary tracking |
| **Notifications**    | Email (SMTP), WhatsApp API, SMS Gateway      | Multi-channel alerting                                   |
| **Reporting**        | PDF (JasperReports or similar), Excel export | Branded reports with company logo                        |
| **Containerization** | Docker + Kubernetes                          | Scalable deployment and orchestration                    |
| **Version Control**  | Git (GitHub/GitLab)                          | Collaborative development                                |
| **Hosting**          | HPE Server (Windows Server 2025)             | On-premise with Synology NAS backup                      |

**  
8\. External Integrations**

| **Integration**      | **Provider**                         | **Purpose**                                 |
| -------------------- | ------------------------------------ | ------------------------------------------- |
| **GPS Tracking**     | RouteControl (track.routecontrol.de) | Live vehicle location and route history     |
| **WhatsApp**         | WhatsApp Business API                | Notifications, reminders, password recovery |
| **Email**            | Company SMTP Server                  | Alerts, reports, and system notifications   |
| **Active Directory** | Windows Server 2025 / Synology       | Future SSO and centralized user management  |

**  
9\. Project Phases and Milestones**

| **Phase** | **Milestone**                 | **Deliverables**                                                                    |
| --------- | ----------------------------- | ----------------------------------------------------------------------------------- |
| **1**     | Requirements & Design         | Finalized PRD, ERD, wireframes, tech stack confirmation, team assembly              |
| **2**     | Core Backend Development      | Database schema, REST APIs for vehicles, employees, assignments, authentication     |
| **3**     | Frontend Development          | Dashboard, vehicle management screens, employee management, data entry forms        |
| **4**     | Services & Inspections Module | TUV tracking, service logging, alerts, appointment scheduling                       |
| **5**     | Reporting & Notifications     | PDF/Excel reports, email/WhatsApp/SMS notifications, expense tracking               |
| **6**     | GPS Integration               | RouteControl API integration, live map, vehicle tracking dashboard                  |
| **7**     | Mobile Access & Testing       | Responsive/mobile interface for drivers, QA testing, UAT with manager               |
| **8**     | Deployment & Go-Live          | Production deployment on HPE server, data migration, user training, go-live support |

**  
10\. Immediate Deliverable: Excel Fleet Tracker**

**While the comprehensive system is being designed and built, the manager (Ahmed) requires an immediate Excel-based solution to track the fleet. This interim tool will:**

- Provide a consolidated view of all 69 vehicles with key information
- Track vehicle-to-employee assignments
- Show TUV inspection expiry dates with conditional formatting (color-coded status)
- Log recent service events (oil change, tire replacement, etc.)
- Include next-service-due reminders based on mileage or date
- Be used as a data source for initial import into the final system

_This Excel file will be created as a priority deliverable and can serve as the basis for migrating data into the web platform once development is complete._

**11\. Risks and Assumptions**

**11.1 Assumptions**

- RouteControl GPS tracking license will be renewed and API access maintained
- Company data currently exists in various Excel files and paper records that can be digitized
- The HPE Server with Windows Server 2025 is available for hosting the application
- Technicians have smartphones capable of accessing a mobile-responsive web application
- The development team will have access to a staging environment for testing

**11.2 Risks**

| **Risk**                             | **Impact** | **Mitigation**                                                              |
| ------------------------------------ | ---------- | --------------------------------------------------------------------------- |
| RouteControl license not renewed     | Medium     | Design GPS module as pluggable; plan for future proprietary solution        |
| Incomplete or inaccurate source data | High       | Conduct data audit with manager before migration; validate all imports      |
| Scope creep during development       | High       | Strict PRD sign-off before development; change request process              |
| User adoption by non-technical staff | Medium     | Intuitive UI design; training sessions; Excel export for familiar workflows |

**  
12\. Document Approval**

| **Role**                  | **Name**       | **Signature** | **Date** |
| ------------------------- | -------------- | ------------- | -------- |
| **Product Owner**         | Refaat Ibrahim |               |          |
| **Stakeholder / Manager** | Ahmed Aladin   |               |          |
| **Technical Lead**        | TBD            |               |          |


