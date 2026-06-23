# Uber Clone Project State

**Last Updated:** Phase 6 - Driver-App Settings
**Current Phase:** Phase 6 - Integrations & Payments

## 1. Project Overview

A ride-hailing platform consisting of a User App, Driver App, Backend API, and Admin Panel. Designed with a scalable architecture to accommodate future payment gateways and third-party integrations.

## 2. Technology Stack & LTS Versions

### Core Infrastructure

- **IDE / Editor:** Visual Studio Code (VS Code)
- **Backend Runtime:** Node.js (v20.x LTS)
- **Database:** PostgreSQL (v16.x LTS) hosted on Neon DB (Azure Frankfurt)
- **ORM:** Prisma (v6.x / v7.x compatible) with @prisma/adapter-pg
- **Cloud Hosting:** AWS (EC2/RDS/S3) — Planned

### Backend (/backend)

- **Framework:** Express.js
- **Environment:** dotenv (v17.3.1)
- **Security:** bcryptjs (Password hashing), jsonwebtoken (JWT)
- **Real-time:** socket.io (v4.x)
- **Database Driver:** pg (PostgreSQL client)
- **Middleware:** cors (Cross-Origin Resource Sharing), express.json() (Built-in parser)
- **Push Notifications:** firebase-admin, expo-server-sdk
- **Dev Tools:** nodemon (v3.1.14)

### Mobile Frontend — User App (/user-app)

- **Framework:** React Native (v0.73.x LTS) via Expo SDK (~55.0.5)
- **Navigation:** @react-navigation/native, @react-navigation/native-stack, react-native-screens (~4.23.0), react-native-safe-area-context (~5.6.2)
- **Storage:** @react-native-async-storage/async-storage
- **Maps & GPS:** react-native-maps (v1.10.x+), expo-location
- **Web Support:** react-native-web, react-dom, @expo/webpack-config

### Mobile Frontend — Driver App (/driver-app)

- **Framework:** React Native (v0.73.x LTS) via Expo SDK (~55.0.5)
- **Maps & GPS:** react-native-maps, expo-location
- **Push Notifications:** expo-notifications, expo-device, expo-constants
- **Web Support:** react-native-web, react-dom

### Web Frontend — Admin Panel (/admin-panel)

- **Framework:** React.js (v18.2.x LTS)
- **Build Tool:** Vite
- **Routing:** react-router-dom
- **Styling:** tailwindcss (v3.x), postcss, autoprefixer
- **UI Assets:** lucide-react

### External Integrations (Modular MVP)

- **Maps:** Google Maps API (Routing, Places, Geocoding) — Web fallback: OpenStreetMap
- **Firebase/Expo:** Push Notifications (Expo Push API routing to APNs/FCM) — Integrated
- **Payments:** PayPal API — Planned (Modular for future Stripe/Razorpay)

## 3. Directory Structure

```
UberClone/
│
├── admin-panel/                      # React.js Web Dashboard (Vite)
│   ├── src/
│   │   ├── config/
│   │   │   └── api.js                # Smart API config via window.location (v1.1)
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx         # Premium CRM with Numeric Sort Fix & Create User (v2.4)
│   │   │   └── Login.jsx             # Secure Admin login with RBAC (v1.0)
│   │   ├── App.jsx                   # Main router and route guards (v1.1)
│   │   ├── index.css                 # Global styles & Tailwind directives
│   │   └── main.jsx                  # React entry point
│   ├── package.json
│   ├── postcss.config.js             # PostCSS Configuration
│   └── tailwind.config.js            # Tailwind v3 Configuration
│
├── backend/                          # Node.js REST API
│   ├── prisma/
│   │   ├── migrations/               # SQL migration history
│   │   └── schema.prisma             # Database schema definition (Updated with fcm_token)
│   ├── public/
│   │   └── index.html                # Mock Driver Simulator for socket testing
│   ├── src/
│   │   ├── config/
│   │   │   ├── firebase-service-account.json # Private Key (GIT IGNORED)
│   │   │   ├── firebase.js           # Firebase Admin SDK initialization (v1.0)
│   │   │   └── prisma.js             # Prisma client (v1.1)
│   │   ├── controllers/
│   │   │   ├── adminController.js    # Secure CRUD, Middle Name & Ascending Sort (v1.4)
│   │   │   ├── authController.js     # Auth logic & FCM Token saving (v1.5)
│   │   │   ├── driverController.js   # Driver status & Prisma upserts (v1.1)
│   │   │   ├── rideController.js     # Added getRiderHistory endpoint (v1.7)
│   │   │   └── userController.js     # User profile fetching and updating (v1.0)
│   │   ├── middleware/
│   │   │   └── authMiddleware.js     # JWT verification (v1.0)
│   │   ├── routes/
│   │   │   ├── adminRoutes.js        # Added POST/PUT/DELETE mutation endpoints (v1.2)
│   │   │   ├── authRoutes.js         # Added Driver Lazy-Loading & Sequence Resets (v1.5)
│   │   │   ├── driverRoutes.js       # Swapped upsert to update to stop ID inflation (v1.2)
│   │   │   ├── rideRoutes.js         # Added /driver/history route (v1.5)
│   │   │   └── userRoutes.js         # User profile routes (v1.0)
│   │   ├── sockets/
│   │   │   └── socketHandler.js      # Added secure JWT Auto-Offline cleanup (v1.3)
│   │   └── index.js                  # Mounted /api/users route (v1.6)
│   ├── .env
│   ├── package.json
│   └── prisma.config.ts              # Prisma configuration
│
├── driver-app/                       # React Native App (Expo) for Drivers
│   ├── src/
│   │   ├── components/
│   │   │   └── Map.js                # Modular Map with Native Pins (v1.1)
│   │   ├── config/
│   │   │   └── api.js                # Smart API config for Web/Mobile (v1.1)
│   │   ├── screens/
│   │   │   ├── HomeScreen.js         # Header UI cleanup, moved logout to Settings (v1.10)
│   │   │   ├── LoginScreen.js        # Driver Auth & RBAC logic (v1.0)
│   │   │   ├── ProfileScreen.js      # Driver Profile editing UI (v1.0)
│   │   │   ├── RegisterScreen.js     # Strict Validation & Forced DRIVER Role (v1.1)
│   │   │   ├── RideHistoryScreen.js  # Historic trips and earnings list (v1.0)
│   │   │   └── SettingsScreen.js     # Settings menu, forced-offline & Socket cleanup (v1.0)
│   │   └── utils/
│   │       ├── notifications.js      # Expo Push Token generator (v1.1)
│   │       └── socket.js             # Centralized WebSocket manager (v1.0)
│   ├── App.js                        # Added Profile/Settings routing (v1.1)
│   ├── app.json                      # Added EAS projectId configuration
│   └── package.json
│
├── user-app/                         # React Native App (Expo) for Riders
│   ├── src/
│   │   ├── components/
│   │   │   ├── LocationSearch.js     # Ahmedabad dummy locations (v1.1)
│   │   │   └── Map.js                # Modular Map with Dynamic Pins (v1.3)
│   │   ├── config/
│   │   │   └── api.js                # Central API configuration (v1.0)
│   │   ├── context/
│   │   ├── navigation/
│   │   ├── screens/
│   │   │   ├── HomeScreen.js         # Added Custom Top Header & Web-Safe Logout (v2.5)
│   │   │   ├── LoginScreen.js        # UI & API Integration (v1.3 - Driver RBAC Block)
│   │   │   ├── ProfileScreen.js      # Profile editing UI & API integration (v1.0)
│   │   │   ├── RegisterScreen.js     # UI & API Integration (v1.5 - Strict Regex Validation)
│   │   │   ├── RideHistoryScreen.js  # Historic rides list with status coloring (v1.0)
│   │   │   └── SettingsScreen.js     # Settings menu & Socket cleanup (v1.1)
│   │   └── utils/
│   │       ├── notifications.js      # Expo Push Token generator (v1.0)
│   │       └── socket.js             # Centralized WebSocket manager (v1.0)
│   ├── App.js                        # Added new screens, hid default headers (v1.2)
│   ├── app.json                      # Added EAS projectId configuration
│   └── package.json
│
├── .gitattributes
├── .gitignore
├── DB_STRUCTURE.md
└── PROJECT_STATE.md                  # Current file
```


## 4. Coding & Versioning Standards

**File Versioning:**
Every created/modified file will contain a version header in the comments.

- **Phase 1:** `v1.0` (creation), `v1.1`, `v1.2` (modifications)
- **Phase 2:** `v2.0` (new file in phase 2) or `v2.1`, `v2.2` (modifications to existing files)
- _Example Header:_ `// File: src/controllers/auth.js | Version: v1.1 | Phase: 1`

**Function Documentation:**
Every function must have a brief explanatory comment above it for easy navigation.

- _Example:_ `// Authenticates user via Firebase token and returns JWT`

## 5. Development Roadmap & Task Tracker

### Phase 1: Setup & Architecture (COMPLETED)
- [x] Initialize global UberClone directory and base sub-directories.
- [x] Initialize Node.js backend directory (npm init, git setup).
- [x] Initialize React Native user-app and driver-app.
- [x] Initialize React.js admin-panel.
- [x] Set up PostgreSQL database schema design (Users, Rides, Payments).

### Phase 2: Backend Development & Database (COMPLETED)
- [x] Implement Express server setup & middleware.
- [x] Connect PostgreSQL using an ORM (Prisma & Neon DB).
- [x] Build Authentication APIs (User/Driver login & signup).
- [x] Build Ride Management APIs (Create, Accept, Cancel). 
- [x] Implement WebSockets (Socket.io) for real-time location tracking.

### Phase 3: Frontend - User App (COMPLETED)
- [x] Setup React Navigation.
- [x] Implement UI for Auth Screens.
- [x] Connect Auth UI to Backend API (Login/Register).
- [x] Integrate Google Maps (Modular Map component established).
- [x] Implement Location Search.
- [x] Implement Ride Request flow (API Integration).
- [x] Socket integration for driver tracking.

### Phase 4: Frontend - Driver App (COMPLETED)
- [x] Setup React Navigation.
- [x] Implement UI for Auth Screens.
- [x] Online/Offline toggle logic.
- [x] Ride Acceptance flow (incoming request UI).
- [x] Map navigation to user and destination (Real-time GPS).

### Phase 5: Admin Panel (COMPLETED)
- [x] Admin authentication.
- [x] Dashboard for real-time ride monitoring.
- [x] User and Driver management tables.

### Phase 6: Integrations & Payments (CURRENT)
- [x] Firebase Push Notifications (FCM) setup for both apps.
- [ ] PayPal integration for checkout processing.
- [ ] Prepare modular payment adapter for future upgrades.

### Phase 7: Testing & AWS Deployment
- [ ] Backend deployment to AWS EC2 / Elastic Beanstalk.
- [ ] Database deployment to AWS RDS.
- [ ] End-to-end testing of the ride flow.

## 6. Change Log & Developer Notes

_This section records changes made, reasons for modifications, and testing confirmations._

- **[Init]**: `PROJECT_STATE.md` created. Awaiting start of Phase 1.
- **[Phase 1]**: Added VS Code to tech stack. Global directory and 4 base sub-directories created successfully.
- **[Phase 1]**: Initialized Node.js backend, installed dependencies (express, dotenv, cors, pg, nodemon), and created `src/index.js` and `.env`.
- **[Phase 1]**: Backend Express server successfully tested via `/api/health` endpoint. Server runs correctly on port 5000.
- **[Phase 1]**: Initialized Expo apps for `user-app` and `driver-app`.
- **[Phase 1]**: Encountered Expo Go version mismatch. Installed web dependencies (`react-dom`, `react-native-web`) to bypass. Successfully verified both apps running via web browser.
- **[Dev Note]**: Android Studio (Pixel 6 emulator) is installed and available for native mobile testing in future phases.
- **[Phase 1]**: Initialized `admin-panel` using Vite + React. Successfully tested development server on port 5173.
- **[Doc Update]**: Expanded Section 3 (Directory Structure) to reflect newly generated foundational files across all 4 environments.
- **[Phase 1]**: Finalized PostgreSQL schema design. Adopted a modular MVP approach focusing strictly on 5 core tables (`users`, `drivers`, `vehicles`, `rides`, `payments`). Advanced features (wallets, tracking, promos) deferred to scale phases. Phase 1 complete.
- **[Phase 2]**: Selected Prisma as the ORM. Initialized Prisma in the backend and mapped the MVP database schema to `schema.prisma`.
- **[Phase 2]**: Selected Neon DB as the serverless PostgreSQL host. Retained VS Code Prisma v6 formatting settings. Preparing for initial database migration.
- **[Phase 2]**: Configured Neon DB project (`uber_clone`) on Postgres 16 via AWS (Asian Region) for optimal latency. Bypassed Neon Auth in favor of upcoming custom JWT app-level auth.
- **[Phase 2]**: Migrated configuration to Prisma 7 standards. Created `prisma.config.ts` to handle database connections and added `pgbouncer=true` to the Neon connection string for serverless pooling compatibility.
- **[Phase 2]**: Successfully executed `init_mvp_schema` migration. Database tables created in Neon DB and Prisma Client generated locally.
- **[Phase 2]**: Resolved Prisma 7 Client adapter initialization and `dotenv` absolute pathing in `index.js`.
- **[Phase 2]**: Created `authController.js` and `authRoutes.js`. Successfully tested `/api/auth/register` endpoint using thunder client, resulting in a `201 Created` database entry.
- **[Phase 2]**: Implemented `exports.login` in `authController.js`. Successfully tested `/api/auth/login` endpoint, returning a `200 OK` with a valid JWT. Authentication APIs are fully operational.
- **[Phase 2]**: Implemented `authMiddleware.js` for JWT route protection. Created `rideController.js` and `rideRoutes.js`. Successfully tested `/api/rides/request` endpoint to create a new ride entry in the database.
- **[Phase 2]**: Upgraded `rideController.js` and `rideRoutes.js` to `v1.1`. Implemented `GET /available` and `PUT /:id/accept` endpoints for Drivers.
- **[Phase 2]**: Resolved `P2003` PostgreSQL Foreign Key constraint error by auto-creating Driver profile records during the ride acceptance flow. Successfully tested end-to-end ride matching.
- **[Phase 2]**: Integrated `socket.io` to the Express server. Created `socketHandler.js` to manage `join_ride` and `update_location` events. Successfully tested 2-way real-time communication using a mock HTML client. Phase 2 officially completed.
- **[Phase 3]**: Set up `@react-navigation/native-stack`. Created `LoginScreen`, `RegisterScreen`, and `HomeScreen`. Implemented UI forms for user authentication.
- **[Phase 3]**: Installed `@react-native-async-storage/async-storage`. Connected `LoginScreen.js` to the backend `/api/auth/login` endpoint. Successfully tested token retrieval and secure device storage, followed by automatic navigation to the Home screen.
- **[Phase 3]**: Updated `schema.prisma` (v1.1) and executed `npx prisma generate` to support `middle_name`.
- **[Phase 3]**: Refined `RegisterScreen.js` (v1.3) to strictly register users as `RIDER` for the user-app context while supporting optional middle names.
- **[Phase 3]**: Successfully tested end-to-end registration flow from Expo Web to Neon DB via the updated Express API.
- **[Phase 3]**: Installed `react-native-maps`.
- **[Phase 3]**: Developed `Map.js` (v1.2) as a modular component using `Platform` detection to prevent "White Screen" crashes on Expo Web.
- **[Phase 3]**: Verified Map rendering on Web via OpenStreetMap iframe fallback and prepared for Native rendering.
- **[Phase 3]**: Developed `LocationSearch.js` (v1.1) featuring a floating UI and mock destination results.
- **[Phase 3]**: Upgraded `HomeScreen.js` (v1.5) with a absolute-fill layout to prevent "White Screen" collapse on web browsers.
- **[Phase 3]**: Implemented a conditional Bottom Panel for ride confirmation after a destination is selected.
- **[Phase 3]**: Properly formatted ## 2. Technology Stack & LTS Versions in the `PROJECT_STATE.md` documentation.
* **[Phase 3]**: Upgraded `authController.js` (v1.3) to provide precise error messages for login (separated email vs. password checks) to improve UX and debugging.
* **[Phase 3]**: Upgraded `LoginScreen.js` (v1.2) to include cross-platform, web-safe alerts for error handling.
* **[Phase 3]**: Upgraded `RegisterScreen.js` (v1.5) with strict frontend Regex validation for emails, 10-digit phone numbers, and strong passwords (minimum 8 chars, 1 uppercase, 1 lowercase, 1 number, 1 special character). Added a separate UI input for the country code.
* **[Phase 3]**: Implemented a centralized API configuration (`src/config/api.js`) to seamlessly manage local network IP addresses for physical device testing. Updated all frontend network requests to use `API_BASE_URL`.
* **[Phase 3]**: Upgraded `HomeScreen.js` (v1.8) to integrate the `POST /api/rides/request` endpoint using the `API_BASE_URL` config. Added frontend UI state management to transition from destination selection to an active ride state.
* **[Phase 3]**: Installed `socket.io-client` in the User App and created `src/utils/socket.js` (v1.0) for centralized WebSocket connection management.
* **[Phase 3]**: Upgraded `HomeScreen.js` (v1.9) with robust socket lifecycle management. Successfully implemented dynamic room joining and real-time listening for location updates, coupled with conditional UI rendering (hiding the search bar and displaying "Finding your driver...").
* **[Phase 3]**: Upgraded `backend/src/index.js` (v1.4) to include `express.static` middleware, enabling the server to host the Mock Driver simulator on the root endpoint.
* **[Phase 3]**: Enhanced `backend/public/index.html` with dynamic room selection and randomized coordinate simulation to bridge testing until the Driver App is built. Phase 3 completely verified and closed.
* **[Phase 4]**: Transitioning to Driver App development.
* **[Phase 4]**: Initialized `driver-app` directory structure (`src/screens`, `src/components`, `src/config`, `src/utils`) and created central `api.js` configuration.
* **[Phase 4]**: Developed `driver-app/src/screens/LoginScreen.js` (v1.0) with strict role-based access control to prevent Rider accounts from accessing the driver dashboard.
* **[Phase 4]**: Installed React Navigation stack in the `driver-app`. Created `App.js` (v1.0) to manage routing between Auth and Driver Dashboard.
* **[Phase 4]**: Created `driver-app/src/config/api.js` (v1.0) to centralize network requests.
* **[Phase 4]**: Migrated database hosting from AWS-Singapore to Azure-Frankfurt to resolve persistent local network/port 5432 connectivity issues.
* **[Phase 4]**: Bypassed Prisma `P1001` connection errors by generating raw SQL via `npx prisma migrate diff` and executing it directly in the Neon Console SQL Editor to establish the database schema.
* **[Phase 4]**: Verified Role-Based Access Control (RBAC) in `driver-app` LoginScreen. Successfully confirmed that the app blocks RIDER accounts from authenticating and accessing the driver dashboard.
* **[Phase 4]**: Developed `driver-app/src/screens/RegisterScreen.js` (v1.1) mapping to the database schema. Included optional `middle_name` field, strict regex validations matching the User App, and hardcoded RBAC role `DRIVER` in the API payload.
* **[Phase 4]**: Documented MVP architectural limitation regarding the `users` table unique constraints (email/phone), requiring strictly separate accounts for Riders and Drivers during Phase 4 testing.
* **[Phase 4]**: Installed `react-native-maps` in the `driver-app`. 
* **[Phase 4]**: Built `driver-app/src/components/Map.js` (v1.0) utilizing a web-safe fallback iframe to prevent browser crashes.
* **[Phase 4]**: Developed `driver-app/src/screens/HomeScreen.js` (v1.0) featuring a full-screen driver dashboard and local state management for the "Go Online/Offline" toggle UI.
* **[Phase 4]**: Integrated real screens into `driver-app/App.js` navigation stack, replacing dummy placeholders.
* **[Phase 4]**: Developed `backend/src/controllers/driverController.js` (v1.1) and `driverRoutes.js` (v1.0) to handle driver status updates. Implemented Prisma `upsert` logic to dynamically create or update `drivers` table records.
* **[Phase 4]**: Resolved Prisma `BigInt` type mismatch by explicitly converting JWT string payloads (`req.user.id`) to `BigInt` within the driver controller.
* **[Phase 4]**: Upgraded `driver-app/src/config/api.js` (v1.1) with dynamic network routing, automatically switching between `localhost` for web browser testing and a physical LAN IP for mobile Hotspot testing to bypass Private Network Access (PNA) blocks.
* **[Phase 4]**: Upgraded `driver-app/src/screens/HomeScreen.js` (v1.1) to integrate the `PUT /api/drivers/status` endpoint. Successfully verified end-to-end database updates for the "Go Online/Offline" toggle UI.
* **[Phase 4]**: Upgraded `user-app/src/screens/LoginScreen.js` (v1.3) to include strict Role-Based Access Control (RBAC), preventing accounts with the `DRIVER` role from accessing the Rider application.
* **[Phase 4]**: Installed `socket.io-client` in the `driver-app`. 
* **[Phase 4]**: Created `driver-app/src/utils/socket.js` (v1.0) with dynamic IP configuration for Web/Mobile testing.
* **[Phase 4]**: Upgraded `driver-app/src/screens/HomeScreen.js` (v1.3) to manage WebSocket lifecycles dynamically tied to the driver's Online/Offline status.
* **[Phase 4]**: Implemented the Incoming Ride UI overlay in the Driver Dashboard, successfully listening for and capturing `new_ride_request` socket events.
* **[Phase 4]**: Globally exposed `socket.io` instance via Express `app.set('io', io)` in `backend/src/index.js` to allow HTTP controllers to trigger WebSocket broadcasts.
* **[Phase 4]**: Upgraded `backend/src/controllers/rideController.js` (v1.2) to emit `new_ride_request` via WebSockets immediately after creating a ride record in the database.
* **[Phase 4]**: Fixed `ReferenceError` in `driver-app/src/screens/HomeScreen.js` by restoring the `declineRide` handler and importing the Native `Alert` module. 
* **[Phase 4]**: Successfully completed end-to-end integration test: User App requests ride -> Backend saves to DB & broadcasts -> Driver App receives socket event & displays UI -> Driver accepts -> Backend `PUT /api/rides/:id/accept` updates DB with `driver_id`.
* **[Phase 4]**: Implemented WebSocket relay in `backend/src/sockets/socketHandler.js` (v1.1) to listen for `ride_accepted` from the Driver and broadcast it specifically to the Rider's room.
* **[Phase 4]**: Upgraded `user-app/src/screens/HomeScreen.js` (v1.10) to listen for the `ride_accepted` socket event. Successfully implemented UI state transitions to break out of the loading state and display "Driver is on the way!".
* **[Phase 4]**: Installed `expo-location` in both `user-app` and `driver-app` to integrate physical device GPS capabilities.
* **[Phase 4]**: Upgraded `driver-app/src/components/Map.js` (v1.1) and `user-app/src/components/Map.js` (v1.3) to dynamically render native `<Marker>` components (Blue for Driver, Green for Pickup) securely skipping the web fallback.
* **[Phase 4]**: Upgraded `user-app/src/screens/HomeScreen.js` (v2.0) to request foreground location permissions, extract true physical GPS coordinates, and transmit real-world data to the Neon DB.
* **[Phase 4]**: Upgraded `driver-app/src/screens/HomeScreen.js` (v1.4) to implement `Location.watchPositionAsync`. Automatically streams live driver movements via WebSockets to the Rider's map interface. Phase 4 officially completed!
* **[Phase 5]**: Initialized `react-router-dom` and `lucide-react` for the Vite-based Admin Panel web application.
* **[Phase 5]**: Developed `admin-panel/src/pages/Login.jsx` (v1.0) with strict Role-Based Access Control. Validated that `RIDER` and `DRIVER` tokens are explicitly rejected, requiring an `ADMIN` role to proceed.
* **[Phase 5]**: Implemented `admin-panel/src/App.jsx` (v1.1) with protected routing, successfully guarding the Dashboard component from unauthenticated access.
* **[Phase 5]**: Developed `backend/src/controllers/adminController.js` (v1.0) with strict `ADMIN` role validation and dynamic Prisma queries for users, drivers, rides, and revenue. Implemented a custom JSON serializer to safely handle Prisma `BigInt` outputs.
* **[Phase 5]**: Created `backend/src/routes/adminRoutes.js` (v1.0) to expose protected GET endpoints (`/stats`, `/users`, `/drivers`, `/rides`), successfully routed through the existing JWT `authMiddleware`.
* **[Phase 5]**: Mounted `/api/admin` routes in `backend/src/index.js`.
* **[Phase 5]**: Successfully verified end-to-end admin data retrieval via Thunder Client, confirming `200 OK` JSON responses with live Neon database metrics.
* **[Phase 5]**: Built `admin-panel/src/config/api.js` (v1.1) utilizing `window.location` logic to dynamically toggle API requests between `localhost` and the physical LAN IP based on the accessing device. Confirmed cross-device capability via Vite's `--host` flag.
* **[Phase 5]**: Migrated Admin Panel styling architecture to `tailwindcss@3`, generating `tailwind.config.js` and `postcss.config.js`. Replaced inline styles and Vite default CSS.
* **[Phase 5]**: Developed `Dashboard.jsx` (v1.6) utilizing Tailwind CSS. Implemented a highly polished, responsive "glassmorphism" UI with a mobile-collapsing sidebar, icon-integrated stat cards, and dynamic status-colored data tables. Phase 5 officially complete!
* **[Phase 6]**: Initialized Firebase Cloud Messaging (FCM) infrastructure. Created `backend/src/config/firebase.js` (v1.0) using the Firebase Admin SDK.
* **[Phase 6]**: Manually patched Neon DB schema via SQL Editor to add `fcm_token` to the `User` table, bypassing Prisma ownership permission blocks.
* **[Phase 6]**: Developed `updateFcmToken` in `authController.js` and registered the `PUT /api/auth/fcm-token` route to allow mobile devices to register push tokens.
* **[Phase 6]**: Installed `expo-notifications` and `expo-device` in the `driver-app` to prepare for frontend token generation.
* **[Phase 6]**: Resolved Prisma schema mapping issues for `fcm_token` and JWT undefined ID payload by updating `authController.js` (v1.5) to safely extract the user ID and store the Expo Push Token.
- **[Phase 6]**: Executed `npx expo install --fix` across both `user-app` and `driver-app` to strictly align package versions (`expo@~55.0.5`, `react-native-safe-area-context@~5.6.2`, `react-native-screens@~4.23.0`), preventing dependency mismatches.
- **[Phase 6]**: Updated `authRoutes.js` (v1.2) to include the `PUT /api/auth/fcm-token` endpoint.
- **[Phase 6]**: Developed `updateFcmToken` in `authController.js` (v1.5). Resolved Prisma mapping errors and JWT payload discrepancies (`req.user.userId` vs `req.user.id`) by implementing fallback ID extraction logic.
- **[Phase 6]**: Installed `expo-server-sdk` in the backend. 
* **[Phase 6]**: Upgraded `rideController.js` (v1.3) to integrate the Expo Push API. Successfully broadcasted localized notifications (`title`, `body`, `data`) alongside WebSockets when a rider requests a cab.
- **[Phase 6]**: Upgraded `driver-app/src/screens/HomeScreen.js` (v1.4) to replace the deprecated `SafeAreaView` from `react-native` with the modern `react-native-safe-area-context` equivalent.
* **[Phase 6]**: Successfully achieved end-to-end push notification delivery on a physical iOS device natively breaking through the background app state.
* **[Phase 6]**: Upgraded `driver-app/src/screens/HomeScreen.js` (v1.5) to solve the WebSocket "Missed Connection" backgrounding issue. Implemented `expo-notifications` tap listeners and a `fetchPendingRide` polling function to safely sync missed ride requests when the app wakes up from a push notification.
* **[Phase 6]**: Configured `expo-notifications` for the `user-app`, generating a unique EAS `projectId` and successfully saving the Rider's `fcm_token` to the Neon DB upon login.
* **[Phase 6]**: Upgraded `backend/src/controllers/rideController.js` (v1.5) to include the Rider in the `acceptRide` database query, extracting their token and firing an Expo Push Notification when a driver accepts the ride.
* **[Phase 6]**: Created `GET /api/rides/:id` endpoint in `backend/src/routes/rideRoutes.js` (v1.2) and `rideController.js` to allow mobile apps to fetch specific ride states.
* **[Phase 6]**: Upgraded `user-app/src/screens/HomeScreen.js` (v2.2) to solve the "Missed Connection" backgrounding issue for Riders. Implemented `expo-notifications` tap listeners and a `syncRideStatus` polling function to safely pull accepted ride data and reconnect to the active Socket room when the app wakes up.
* **[Phase 6]**: Updated `backend/src/index.js` (v1.6) Socket.io initialization with aggressive `pingTimeout` (10000ms) and `pingInterval` (5000ms) to attempt faster detection of dropped connections.
* **[Phase 6]**: Upgraded `driver-app/src/screens/HomeScreen.js` (v1.8) to fix a React Native race condition where the socket connects before the `on('connect')` listener attaches, ensuring the driver's JWT is reliably emitted via `register_driver`.
* **[Phase 6]**: *Note:* The "App Force Closed" auto-offline Neon DB sync is currently experiencing mobile OS background-kill limitations (Ghost Sockets). Debugging this specific edge-case is officially deferred to a later phase to prioritize core UI flow.
* **[Phase 6]**: Completed the full Ride Lifecycle architecture. Created `PUT /api/rides/:id/start` in `rideController.js` (v1.7) to transition rides to the `STARTED` state, emitting `ride_started` via WebSockets and sending "Picked Up" push notifications to the Rider.
* **[Phase 6]**: Upgraded `driver-app/src/screens/HomeScreen.js` (v1.9) to split the active ride UI into phases (`ACCEPTED` vs `STARTED`), dynamically swapping the bottom panel action buttons from "PICKED UP" (orange) to "COMPLETE RIDE" (blue).
* **[Phase 6]**: Overhauled `user-app/src/screens/HomeScreen.js` (v2.3) to react to all driver lifecycle events (`ride_accepted`, `ride_started`, `ride_completed`, `ride_cancelled`). Implemented a rider-side Cancellation Modal that allows the user to cancel the ride while searching or waiting for the driver.
* **[Phase 6]**: Updated `user-app/src/components/LocationSearch.js` (v1.1) to use prime Ahmedabad, Gujarat locations (SG Highway, Vastrapur Lake, Manek Chowk, Science City) as the default search presets.
* **[Phase 6]**: User-App and Driver-App UI/UX update using the tailwind css on hold for later until mentioned by the developer.
* **[Phase 6]**: Upgraded `backend/src/controllers/adminController.js` (v1.4) and `adminRoutes.js` (v1.2) to support full CRUD operations. Added `POST /api/admin/users`, `PUT /api/admin/users/:id`, `DELETE /api/admin/users/:id`, and `DELETE /api/admin/rides/:id`.
* **[Phase 6]**: Implemented `bcryptjs` in `adminController.js` to securely hash passwords for manually created users. Added automation to instantly scaffold a pending `drivers` table record whenever an admin creates a user with the `DRIVER` role.
* **[Phase 6]**: Modified all `adminController.js` GET queries to explicitly use `orderBy: { id: "asc" }`, resolving the default descending order behavior. Added `middle_name` to all Prisma selection payloads.
* **[Phase 6]**: Overhauled `admin-panel/src/pages/Dashboard.jsx` (v2.3) into a fully functional CRM. Built a universal text Search Engine and dynamic column Sorting logic (Ascending/Descending toggles).
* **[Phase 6]**: Built Tailwind CSS glassmorphism Modals in `Dashboard.jsx` for Editing and Creating users. Implemented robust form handling featuring optional `middle_name` inputs, required field indicators (`*`), and a dedicated Country Code selector that automatically merges with the phone number payload.
* **[Phase 6]**: Discovered a PostgreSQL "Sequence Exhaustion" bug where Driver IDs were inflating due to `upsert` logic. Upgraded `driverController.js` (v1.2) to use a strict `update` command, bypassing the hidden sequence generator.
* **[Phase 6]**: Implemented a "Lazy-Loading" architecture for Driver profiles to prevent database bloat. Upgraded `authController.js` (v1.5) to intercept initial driver logins, automatically executing a `setval` raw SQL sequence reset and generating a `drivers` table record on the fly.
* **[Phase 6]**: Upgraded `admin-panel/src/pages/Dashboard.jsx` (v2.4) to include a "Create User" workflow. Implemented form validation for `middle_name` (optional) and strict Country Code parsing (+91, +1, etc.) for phone numbers.
* **[Phase 6]**: Resolved a Lexical Sorting bug in the Admin Panel tables where string-based IDs sorted alphabetically (e.g., 1, 103, 2). Updated the `getProcessedData` sorting engine to explicitly coerce `id` and `fare_amount` into Javascript `Number` types for mathematically accurate ascending/descending sorts.
* **[Phase 6]**: Expanded backend API to support User Profile management. Created `userController.js` and `userRoutes.js` to handle `GET /api/users/profile` and `PUT /api/users/profile`.
* **[Phase 6]**: Upgraded `rideController.js` (v1.7) to include `getRiderHistory`, fetching all past rides associated with the authenticated user, ordered by date descending.
* **[Phase 6]**: Developed `ProfileScreen.js` (v1.0) and `RideHistoryScreen.js` (v1.0) in the User App to allow riders to update their personal details and review past trip fares/statuses.
* **[Phase 6]**: Developed `SettingsScreen.js` (v1.1) in the User App to act as a navigation hub for profile management.
* **[Phase 6]**: Upgraded `user-app/App.js` (v1.2) to register the new screens. Resolved a React Navigation UI bug by globally hiding the default header (`headerShown: false`) on the Home Screen to eliminate the automatic "Back" arrow.
* **[Phase 6]**: Overhauled the top UI of `user-app/src/screens/HomeScreen.js` (v2.5) to match the Driver App, adding a custom floating header with dedicated "Logout" and "Settings" buttons.
* **[Phase 6]**: Fixed a cross-platform compatibility bug where React Native's `Alert.alert` failed to trigger on Expo Web. Implemented a "Web-Safe" fallback using `window.confirm` for the Logout flow.
* **[Phase 6]**: Hardened the Logout flow across the User App by explicitly calling `socket.disconnect()` before purging the `AsyncStorage` token, preventing ghost WebSocket connections from lingering on the server.
* **[Phase 6]**: Expanded backend `rideController.js` and `rideRoutes.js` (v1.5) to include `getDriverHistory` (`GET /api/rides/driver/history`), allowing drivers to fetch past trips and earnings.
* **[Phase 6]**: Developed `ProfileScreen.js` (v1.0) and `RideHistoryScreen.js` (v1.0) in the Driver App, dynamically reusing the universal `/api/users/profile` endpoints for driver details.
* **[Phase 6]**: Developed `SettingsScreen.js` (v1.0) in the Driver App. Implemented a secure, web-safe logout flow that explicitly forces the driver's database status to `offline` and disconnects the WebSocket before clearing local storage.
* **[Phase 6]**: Upgraded `driver-app/App.js` (v1.1) to register the new settings, profile, and history screens within the React Navigation stack.
* **[Phase 6]**: Refined the Driver App UX by upgrading `driver-app/src/screens/HomeScreen.js` (v1.10). Replaced the redundant Home Screen logout button with a dedicated Settings gear icon, centralizing the logout flow to prevent accidental mid-shift logouts and reduce map UI clutter.

## 7. Rollback State

To roll back the AI's context, paste this entire document into the chat and state: "Rollback to this state." The AI will ignore previous prompt history and resume from the unchecked tasks and current code versions documented here. Also all the new changes/modification/updates must be documented after getting the valid confirmation from the user.

## 8. Active Database Schema (MVP Core)

_Designed for modularity. Future tables (Wallets, Promos, Ratings, Cities) will be linked via Foreign Keys as the app scales._

**1. users (Riders & Drivers)**
| Field | Type | Description |
|---|---|---|
| id (PK) | BIGINT | Unique ID |
| uuid | UUID | Public identifier |
| first_name, middle_name, last_name | VARCHAR(100) | middle_name is optional |
| email | VARCHAR(150) UNIQUE | |
| phone | VARCHAR(20) UNIQUE | |
| password_hash | VARCHAR(255) | |
| role | ENUM | 'rider', 'driver', 'admin' |
| fcm_token | TEXT | Expo Push Token for notifications |
| is_active, is_verified | BOOLEAN | |
| created_at, updated_at | TIMESTAMP | |

**2. drivers (1-to-1 with users)**
| Field | Type | Description |
|---|---|---|
| id (PK) | BIGINT | |
| user_id (FK) | BIGINT | References users.id |
| license_number | VARCHAR(50) | |
| is_online | BOOLEAN | |
| current_latitude | DECIMAL(10,8) | PostGIS point for future scale |
| current_longitude | DECIMAL(11,8) | PostGIS point for future scale |
| approval_status | ENUM | 'pending', 'approved', 'rejected' |

**3. vehicles (1-to-Many with drivers)**
| Field | Type | Description |
|---|---|---|
| id (PK) | BIGINT | |
| driver_id (FK) | BIGINT | References drivers.id |
| make, model, color | VARCHAR | |
| plate_number | VARCHAR(20) UNIQUE | |
| created_at | TIMESTAMP | |

**4. rides (The Core Engine)**
| Field | Type | Description |
|---|---|---|
| id (PK) | BIGINT | |
| rider_id (FK) | BIGINT | References users.id |
| driver_id (FK) | BIGINT | Nullable until accepted |
| pickup_lat, pickup_lng | DECIMAL | |
| drop_lat, drop_lng | DECIMAL | |
| status | ENUM | 'requested','accepted','started','completed','cancelled' |
| fare_amount | DECIMAL(10,2) | Calculated estimated fare |
| requested_at, completed_at| TIMESTAMP | |

**5. payments**
| Field | Type | Description |
|---|---|---|
| id (PK) | BIGINT | |
| ride_id (FK) | BIGINT | References rides.id |
| amount | DECIMAL(10,2) | |
| payment_method | ENUM | 'card', 'cash' (MVP) |
| payment_status | ENUM | 'pending', 'completed', 'failed' |
