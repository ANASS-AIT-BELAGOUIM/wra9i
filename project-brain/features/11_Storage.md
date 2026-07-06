# Storage

---

# Purpose

The Storage feature defines how Wra9i stores, retrieves and manages user data.

The MVP follows an Offline First approach.

All user data is stored locally on the device.

The application must remain fully functional without an internet connection.

---

# Storage Objective

Provide:

- Fast access to data
- Reliable local persistence
- Offline functionality
- Simple architecture
- Easy migration to future cloud synchronization

---

# Storage Strategy

Current MVP

Storage Type

AsyncStorage

Characteristics

- Local
- Offline
- Simple
- Persistent

Future

SQLite

Cloud Sync

Automatic Backup

---

# Offline First

Wra9i is designed to work without internet.

Users should be able to:

Add vehicles.

Add documents.

Add maintenance.

Add expenses.

Receive reminders.

Restart the application.

Continue working.

No internet required.

---

# Stored Data

Current MVP

Vehicles

Documents

Maintenance

Expenses

Notifications

Application Preferences

Future

Profile

Cloud Account

Fleet

OCR Data

Reports

---

# Data Structure

Vehicle

↓

Documents

↓

Maintenance

↓

Expenses

↓

Notifications

All entities are connected to one vehicle.

---

# Storage Rules

Every record has a unique ID.

Deleting a vehicle removes all related data.

Changes are saved immediately.

No temporary unsaved state.

---

# Read Operations

Load data when needed.

Avoid loading unnecessary information.

Use lazy loading where appropriate.

---

# Write Operations

Every modification should immediately update local storage.

Examples

Create

Update

Delete

Restore (Future)

---

# Delete Rules

Deleting a vehicle removes:

Documents

Maintenance

Expenses

Notifications

Confirmation is always required.

---

# Data Persistence

All data must remain after:

Application restart

Phone restart

Offline usage

App update (when possible)

---

# Backup

Current MVP

No backup.

Future

Manual Export

Automatic Backup

Cloud Backup

Google Drive

iCloud

---

# Restore

Current MVP

Not available.

Future

Restore from Backup.

Cloud Restore.

Import JSON.

Import Excel.

---

# Data Migration

Future versions may migrate:

AsyncStorage

↓

SQLite

↓

Cloud

Migration should never cause data loss.

---

# Security

Current MVP

Local storage only.

No personal data transmitted.

Future

Encrypted database.

Cloud encryption.

Authentication.

---

# Performance

Storage operations should be fast.

Avoid unnecessary writes.

Avoid duplicated records.

Optimize repeated reads.

---

# Storage Limits

Current MVP

Limited only by device storage.

Future

Cloud storage quotas.

Fleet limits.

---

# Data Validation

Before saving

Validate required fields.

Prevent duplicate IDs.

Prevent corrupted objects.

Reject invalid values.

---

# Error Handling

If storage fails:

Display friendly message.

Retry operation.

Never lose existing data.

Log errors for debugging.

---

# Related Features

Vehicles

Documents

Maintenance

Expenses

Notifications

Settings

Profile

---

# Related Technologies

Current

AsyncStorage

Future

SQLite

Firebase

Supabase

Custom Backend

---

# Edge Cases

Storage full.

Corrupted storage.

Deleted records.

Large number of vehicles.

Large number of expenses.

Application updated.

Unexpected shutdown while saving.

---

# Acceptance Criteria

Data is saved successfully.

Data persists after restart.

Offline mode works.

Deleting records updates storage correctly.

No duplicated records.

No crashes occur.

Storage remains responsive.

---

# Future Improvements

SQLite migration.

Automatic backup.

Cloud synchronization.

Conflict resolution.

Data export.

Data import.

Encrypted local database.

Fleet synchronization.

---

# Notes

Storage is the foundation of the MVP.

All future cloud features should build on the existing local-first architecture.

Users should always own and access their data, even without internet.