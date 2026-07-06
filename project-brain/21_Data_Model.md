# Wra9i Data Model

---

# Purpose

This document defines the data models used in Wra9i.

It serves as the single source of truth for the application's data structure.

Every developer and AI assistant must follow this document before creating or modifying models.

---

# Data Philosophy

Every piece of information belongs to a vehicle.

Vehicle is the root entity of the application.

All related data is connected to a vehicle.

---

# Entity Relationship

Vehicle
│
├── Documents
├── Maintenance
├── Expenses
└── Notifications

Settings are independent.

---

# Vehicle Model

Purpose

Represents one vehicle.

Fields

id

type

brand

model

licensePlate

year

color

fuelType

transmission

vin

purchaseDate

purchasePrice

currentMileage

photo

notes

createdAt

updatedAt

Relationships

One Vehicle

↓

Many Documents

Many Maintenance Records

Many Expenses

Many Notifications

---

# Document Model

Purpose

Represents one document linked to a vehicle.

Fields

id

vehicleId

type

number

issuer

expirationDate

status

notes

filePath

createdAt

updatedAt

Relationships

Many Documents

↓

One Vehicle

---

# Maintenance Model

Purpose

Represents one maintenance operation.

Fields

id

vehicleId

type

date

mileage

cost

garage

technician

nextMaintenanceDate

nextMaintenanceMileage

invoice

notes

createdAt

updatedAt

Relationships

Many Maintenance Records

↓

One Vehicle

---

# Expense Model

Purpose

Represents one expense.

Fields

id

vehicleId

category

title

amount

paymentMethod

date

description

notes

createdAt

updatedAt

Relationships

Many Expenses

↓

One Vehicle

---

# Notification Model

Purpose

Represents one reminder.

Fields

id

vehicleId

relatedItemId

type

title

message

priority

status

scheduledDate

createdAt

updatedAt

Relationships

Many Notifications

↓

One Vehicle

---

# Settings Model

Purpose

Stores application preferences.

Fields

language

theme

notificationsEnabled

notificationPermission

appVersion

createdAt

updatedAt

No relationship with vehicles.

---

# Entity Relationships

Vehicle

1

↓

Many Documents

Vehicle

1

↓

Many Maintenance Records

Vehicle

1

↓

Many Expenses

Vehicle

1

↓

Many Notifications

---

# Data Rules

Every entity has a unique id.

Every entity contains:

createdAt

updatedAt

No orphan records are allowed.

Deleting a vehicle deletes all related records.

---

# Storage Strategy

Current MVP

AsyncStorage

Future

SQLite

Cloud Sync

---

# Naming Rules

Use camelCase.

Examples

vehicleId

licensePlate

purchaseDate

createdAt

updatedAt

Avoid abbreviations.

---

# Status Values

Document

upToDate

expiringSoon

expired

Maintenance

completed

upcoming

overdue

Notification

unread

read

completed

---

# Future Models

FuelRecord

ServiceReminder

Garage

User

Fleet

CloudAccount

Backup

Report

---

# Final Rule

Every new feature must use existing models whenever possible.

Do not create duplicate models.

Update this document before changing the application's data structure.