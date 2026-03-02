# Uber Clone Project State
**Last Updated:** Phase 1 - Admin Panel Complete, DB Schema Next
**Current Phase:** Phase 1 - Setup & Architecture

## 1. Project Overview
A ride-hailing platform consisting of a User App, Driver App, Backend API, and Admin Panel. Designed with a scalable architecture to accommodate future payment gateways and third-party integrations.

## 2. Technology Stack & LTS Versions
* **IDE / Editor:** Visual Studio Code (VS Code)
* **Mobile Frontend (User & Driver):** React Native (v0.73.x LTS)
* **Web Frontend (Admin):** React.js (v18.2.x LTS)
* **Backend:** Node.js (v20.x LTS) with Express.js
* **Database:** PostgreSQL (v16.x LTS)
* **Cloud Hosting:** AWS (EC2/RDS/S3)
* **Integrations:** * Google Maps API (Routing, Places, Geocoding)
  * Firebase (Push Notifications, Phone Auth)
  * PayPal API (Payments - built modularly for future stripe/razorpay expansion)

## 3. Directory Structure

UberClone/
│
├── PROJECT_STATE.md          # Current file
├── backend/                  # Node.js REST API & WebSockets
│   ├── .env                  # Environment variables
│   ├── package.json
│   └── src/
│       └── index.js          # Server entry point (v1.0)
├── user-app/                 # React Native App (Expo) for Riders
│   ├── App.js                # Main app component
│   └── package.json
├── driver-app/               # React Native App (Expo) for Drivers
│   ├── App.js                # Main app component
│   └── package.json
└── admin-panel/              # React.js Web Dashboard (Vite)
    ├── package.json
    └── src/
        ├── App.jsx           # Main dashboard component
        └── main.jsx          # React entry point

## 4. Coding & Versioning Standards
**File Versioning:**
Every created/modified file will contain a version header in the comments.
* **Phase 1:** `v1.0` (creation), `v1.1`, `v1.2` (modifications)
* **Phase 2:** `v2.0` (new file in phase 2) or `v2.1`, `v2.2` (modifications to existing files)
* *Example Header:* `// File: src/controllers/auth.js | Version: v1.1 | Phase: 1`

**Function Documentation:**
Every function must have a brief explanatory comment above it for easy navigation.
* *Example:* `// Authenticates user via Firebase token and returns JWT`

## 5. Development Roadmap & Task Tracker

### Phase 1: Setup & Architecture (CURRENT)
- [x] Initialize global UberClone directory and base sub-directories.
- [x] Initialize Node.js backend directory (npm init, git setup).
- [x] Initialize React Native user-app and driver-app.
- [x] Initialize React.js admin-panel.
- [ ] Set up PostgreSQL database schema design (Users, Rides, Payments).

### Phase 2: Backend Development & Database
- [ ] Implement Express server setup & middleware.
- [ ] Connect PostgreSQL using an ORM (e.g., Sequelize or Prisma).
- [ ] Build Authentication APIs (User/Driver login & signup).
- [ ] Build Ride Management APIs (Create, Accept, Cancel).
- [ ] Implement WebSockets (Socket.io) for real-time location tracking.

### Phase 3: Frontend - User App
- [ ] Setup React Navigation.
- [ ] Implement UI for Auth Screens.
- [ ] Integrate Google Maps (Map display, origin/destination search).
- [ ] Implement Ride Request flow.
- [ ] Socket integration for driver tracking.

### Phase 4: Frontend - Driver App
- [ ] Setup React Navigation.
- [ ] Implement UI for Auth Screens.
- [ ] Online/Offline toggle logic.
- [ ] Ride Acceptance flow (incoming request UI).
- [ ] Map navigation to user and destination.

### Phase 5: Admin Panel
- [ ] Admin authentication.
- [ ] Dashboard for real-time ride monitoring.
- [ ] User and Driver management tables.

### Phase 6: Integrations & Payments
- [ ] Firebase Push Notifications (FCM) setup for both apps.
- [ ] PayPal integration for checkout processing.
- [ ] Prepare modular payment adapter for future upgrades.

### Phase 7: Testing & AWS Deployment
- [ ] Backend deployment to AWS EC2 / Elastic Beanstalk.
- [ ] Database deployment to AWS RDS.
- [ ] End-to-end testing of the ride flow.

## 6. Change Log & Developer Notes
*This section records changes made, reasons for modifications, and testing confirmations.*

* **[Init]**: `PROJECT_STATE.md` created. Awaiting start of Phase 1.
* **[Phase 1]**: Added VS Code to tech stack. Global directory and 4 base sub-directories created successfully.
* **[Phase 1]**: Initialized Node.js backend, installed dependencies (express, dotenv, cors, pg, nodemon), and created `src/index.js` and `.env`.
* **[Phase 1]**: Backend Express server successfully tested via `/api/health` endpoint. Server runs correctly on port 5000.
* **[Phase 1]**: Initialized Expo apps for `user-app` and `driver-app`. 
* **[Phase 1]**: Encountered Expo Go version mismatch. Installed web dependencies (`react-dom`, `react-native-web`) to bypass. Successfully verified both apps running via web browser.
* **[Dev Note]**: Android Studio (Pixel 6 emulator) is installed and available for native mobile testing in future phases.
* **[Phase 1]**: Initialized `admin-panel` using Vite + React. Successfully tested development server on port 5173.
* **[Doc Update]**: Expanded Section 3 (Directory Structure) to reflect newly generated foundational files across all 4 environments.

## 7. Rollback State
To roll back the AI's context, paste this entire document into the chat and state: "Rollback to this state." The AI will ignore previous prompt history and resume from the unchecked tasks and current code versions documented here. Also all the new changes/modification/updates must be documented after getting the valid confirmation from the user. 