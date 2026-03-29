A. CORE USER SYSTEM:

1. users: Stores both riders and drivers (role-based system).

| Field             | Type                           | Description       |
| ----------------- | ------------------------------ | ----------------- |
| id (PK)           | BIGINT                         | Unique user ID    |
| uuid              | UUID                           | Public identifier |
| first_name        | VARCHAR(100)                   |                   |
| middle_name       | VARCHAR(100)                   | Not required      | 
| last_name         | VARCHAR(100)                   |                   |
| email             | VARCHAR(150) UNIQUE            |                   |
| phone             | VARCHAR(20) UNIQUE             |                   |
| password_hash     | VARCHAR(255)                   |                   |
| role              | ENUM('rider','driver','admin') |                   |
| profile_image_url | TEXT                           |                   |
| is_verified       | BOOLEAN                        |                   |
| is_active         | BOOLEAN                        |                   |
| created_at        | TIMESTAMP                      |                   |
| updated_at        | TIMESTAMP                      |                   |

B. DRIVER RELATED TABLES: 

2. drivers: Driver-specific details (1-to-1 with users)

| Field                   | Type                                  |
| ----------------------- | ------------------------------------- |
| id (PK)                 | BIGINT                                |
| user_id (FK → users.id) | BIGINT                                |
| license_number          | VARCHAR(50)                           |
| license_expiry          | DATE                                  |
| rating_avg              | DECIMAL(2,1)                          |
| total_rides             | INT                                   |
| is_online               | BOOLEAN                               |
| current_latitude        | DECIMAL(10,8)                         |
| current_longitude       | DECIMAL(11,8)                         |
| approval_status         | ENUM('pending','approved','rejected') |
| created_at              | TIMESTAMP                             |

3. vehicles:

| Field                       | Type               |
| --------------------------- | ------------------ |
| id (PK)                     | BIGINT             |
| driver_id (FK → drivers.id) | BIGINT             |
| vehicle_type_id (FK)        | BIGINT             |
| make                        | VARCHAR(100)       |
| model                       | VARCHAR(100)       |
| year                        | INT                |
| color                       | VARCHAR(50)        |
| plate_number                | VARCHAR(20) UNIQUE |
| insurance_number            | VARCHAR(100)       |
| insurance_expiry            | DATE               |
| created_at                  | TIMESTAMP          |

4. vehicles_types:

| Field            | Type          |                        |
| ---------------- | ------------- | ---------------------- |
| id (PK)          | BIGINT        |                        |
| name             | VARCHAR(50)   | (Economy, Premium, XL) |
| base_fare        | DECIMAL(10,2) |                        |
| per_km_rate      | DECIMAL(10,2) |                        |
| per_minute_rate  | DECIMAL(10,2) |                        |
| cancellation_fee | DECIMAL(10,2) |                        |
| max_passengers   | INT           |                        |

C. LOCATION AND RIDE SYSTEM: 

5. rides:

| Field                                   | Type                                                                     |
| --------------------------------------- | ------------------------------------------------------------------------ |
| id (PK)                                 | BIGINT                                                                   |
| rider_id (FK → users.id)                | BIGINT                                                                   |
| driver_id (FK → drivers.id)             | BIGINT                                                                   |
| vehicle_id (FK → vehicles.id)           | BIGINT                                                                   |
| vehicle_type_id (FK → vehicle_types.id) | BIGINT                                                                   |
| pickup_latitude                         | DECIMAL(10,8)                                                            |
| pickup_longitude                        | DECIMAL(11,8)                                                            |
| pickup_address                          | TEXT                                                                     |
| drop_latitude                           | DECIMAL(10,8)                                                            |
| drop_longitude                          | DECIMAL(11,8)                                                            |
| drop_address                            | TEXT                                                                     |
| estimated_distance_km                   | DECIMAL(8,2)                                                             |
| estimated_duration_min                  | INT                                                                      |
| actual_distance_km                      | DECIMAL(8,2)                                                             |
| actual_duration_min                     | INT                                                                      |
| status                                  | ENUM('requested','accepted','arrived','started','completed','cancelled') |
| cancellation_reason                     | TEXT                                                                     |
| surge_multiplier                        | DECIMAL(3,2)                                                             |
| requested_at                            | TIMESTAMP                                                                |
| accepted_at                             | TIMESTAMP                                                                |
| started_at                              | TIMESTAMP                                                                |
| completed_at                            | TIMESTAMP                                                                |
| cancelled_at                            | TIMESTAMP                                                                |

6. ride_tracking: Stores real-time ride GPS tracking

| Field                   | Type          |
| ----------------------- | ------------- |
| id (PK)                 | BIGINT        |
| ride_id (FK → rides.id) | BIGINT        |
| latitude                | DECIMAL(10,8) |
| longitude               | DECIMAL(11,8) |
| recorded_at             | TIMESTAMP     |

D. PAYMENTS SYSTEM: 

7. payments:

| Field                   | Type                                            |
| ----------------------- | ----------------------------------------------- |
| id (PK)                 | BIGINT                                          |
| ride_id (FK → rides.id) | BIGINT                                          |
| user_id (FK → users.id) | BIGINT                                          |
| amount                  | DECIMAL(10,2)                                   |
| tax_amount              | DECIMAL(10,2)                                   |
| discount_amount         | DECIMAL(10,2)                                   |
| total_amount            | DECIMAL(10,2)                                   |
| payment_method          | ENUM('card','wallet','cash','upi')              |
| payment_status          | ENUM('pending','completed','failed','refunded') |
| transaction_id          | VARCHAR(255)                                    |
| paid_at                 | TIMESTAMP                                       |

8. wallets:

| Field                   | Type          |
| ----------------------- | ------------- |
| id (PK)                 | BIGINT        |
| user_id (FK → users.id) | BIGINT        |
| balance                 | DECIMAL(10,2) |
| updated_at              | TIMESTAMP     |

9. wallet_transactions:

| Field                       | Type                   |
| --------------------------- | ---------------------- |
| id (PK)                     | BIGINT                 |
| wallet_id (FK → wallets.id) | BIGINT                 |
| type                        | ENUM('credit','debit') |
| amount                      | DECIMAL(10,2)          |
| reference_id                | BIGINT                 |
| reference_type              | VARCHAR(50)            |
| created_at                  | TIMESTAMP              |

E.RATINGS SYSTEM: 

10. ratings:

| Field                       | Type      |
| --------------------------- | --------- |
| id (PK)                     | BIGINT    |
| ride_id (FK → rides.id)     | BIGINT    |
| reviewer_id (FK → users.id) | BIGINT    |
| reviewee_id (FK → users.id) | BIGINT    |
| rating                      | INT (1-5) |
| comment                     | TEXT      |
| created_at                  | TIMESTAMP |

F. PROMOTION AND COUPONS: 

11. promotions:

| Field               | Type                      |
| ------------------- | ------------------------- |
| id (PK)             | BIGINT                    |
| code                | VARCHAR(50) UNIQUE        |
| description         | TEXT                      |
| discount_type       | ENUM('percentage','flat') |
| discount_value      | DECIMAL(10,2)             |
| max_discount_amount | DECIMAL(10,2)             |
| min_ride_amount     | DECIMAL(10,2)             |
| usage_limit         | INT                       |
| per_user_limit      | INT                       |
| valid_from          | TIMESTAMP                 |
| valid_until         | TIMESTAMP                 |
| is_active           | BOOLEAN                   |

12. promotion_usages:

| Field                             | Type      |
| --------------------------------- | --------- |
| id (PK)                           | BIGINT    |
| promotion_id (FK → promotions.id) | BIGINT    |
| user_id (FK → users.id)           | BIGINT    |
| ride_id (FK → rides.id)           | BIGINT    |
| used_at                           | TIMESTAMP |

G. MULTI-CITY SUPPORT (FUTURE): Add city_id in: users, drivers, and rides 

13. cities:

| Field     | Type         |
| --------- | ------------ |
| id (PK)   | BIGINT       |
| name      | VARCHAR(100) |
| state     | VARCHAR(100) |
| country   | VARCHAR(100) |
| is_active | BOOLEAN      |

H. NOTIFICATIONS: 

14. notifications:

| Field                   | Type         |
| ----------------------- | ------------ |
| id (PK)                 | BIGINT       |
| user_id (FK → users.id) | BIGINT       |
| title                   | VARCHAR(255) |
| message                 | TEXT         |
| type                    | VARCHAR(50)  |
| is_read                 | BOOLEAN      |
| created_at              | TIMESTAMP    |

I. ADMIN/SUPPORT: 

15. support_tickets:

| Field                   | Type                                           |
| ----------------------- | ---------------------------------------------- |
| id (PK)                 | BIGINT                                         |
| user_id (FK → users.id) | BIGINT                                         |
| ride_id (FK → rides.id) |                                                |
| subject                 | VARCHAR(255)                                   |
| description             | TEXT                                           |
| status                  | ENUM('open','in_progress','resolved','closed') |
| created_at              | TIMESTAMP                                      |
| resolved_at             | TIMESTAMP                                      |

J. AUTHENTICATION: 

16. refresh_tockens:

| Field                   | Type      |
| ----------------------- | --------- |
| id (PK)                 | BIGINT    |
| user_id (FK → users.id) | BIGINT    |
| token                   | TEXT      |
| expires_at              | TIMESTAMP |
| revoked                 | BOOLEAN   |
| created_at              | TIMESTAMP |



✅ ABSOLUTELY REQUIRED (MVP CORE)
Admin dashbaord is necessary
Without these, the app cannot function.

1. users ✅
Required
You need:
Rider accounts
Driver accounts
Authentication
Phone/email
Without users → no system.

2. drivers ✅
Required
Even if you merge this into users initially, you still need:
License info
Online/offline status
Approval state

3. vehicles ✅
Required
At least:
Driver ↔ vehicle mapping
Vehicle details for rider display
You can simplify vehicle_types initially.

4. rides ✅
Critical Core Table
This is the heart of the system.
Without rides:
No booking
No trip lifecycle
No history
Minimum fields needed:
rider_id
driver_id
pickup location
drop location
status
timestamps

5. payments ✅:
Required if not cash-only
If you start with:
Cash only → can simplify
Digital payments → required
Minimum fields:
ride_id
amount
status
method



🟡 IMPORTANT BUT CAN BE ADDED LATER
These improve UX but are not core for functionality.

6. vehicle_types 🟡
Not strictly required.
MVP alternative:
Hardcode ride types in backend.
Add later for:
Economy
Premium
XL
Auto / Bike etc.

7. ratings 🟡
You can launch without ratings.
But eventually required for:
Trust
Driver performance
Not technically needed for ride booking.

8. cities 🟡
If launching in one city only, skip this.
Add when:
Multi-city expansion

9. refresh_tokens 🟡
Depends on auth implementation.
If:
Using simple JWT → optional
Using secure token rotation → needed


🔵 ADVANCED / SCALE FEATURES
Not needed for MVP.

10. ride_tracking 🔵
Real-time tracking table.
MVP alternative:
Use WebSockets + Redis only
Store final route only
Persisting every GPS point is heavy.
Add later for:
Ride replay
Safety
Route auditing

11. wallets 🔵
Not required initially.
Add later for:
Refund balance
Promo credits
In-app wallet

12. wallet_transactions 🔵
Only needed if wallet exists.

13. notifications 🔵
MVP alternative:
Use Firebase push only
Don’t store history
Add later if:
In-app notification center needed


🔴BUSINESS ENHANCEMENTS / NON-FUNCTIONAL CORE
14. promotions 🔴
Not required for functionality.
Pure growth/marketing feature.

15. promotion_usages 🔴
Only needed if promos exist.

16. support_tickets 🔴
MVP alternative:
Just email support
Add later when:
You scale



📊 Important Indexing Strategy:
Add indexes on:
users.email
users.phone
drivers.is_online
rides.status
rides.rider_id
rides.driver_id
rides.requested_at
ride_tracking (ride_id, recorded_at)
payments.ride_id

🧠 Production-Level Improvements:
For a real-world scalable Uber clone, you would also:
Use Redis for:
Driver location caching
Ride matching
Use PostGIS for geospatial queries
Separate microservices:
Auth Service
Ride Service
Payment Service
Notification Service
Use event-driven architecture (Kafka)

📌 ER Relationship Overview:
One user → One driver (optional)
One driver → Many vehicles
One rider → Many rides
One ride → One payment
One ride → Many tracking points
One ride → One rating (driver + rider)
