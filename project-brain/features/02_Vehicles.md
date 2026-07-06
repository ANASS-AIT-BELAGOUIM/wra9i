# Vehicles

---

# Purpose

The Vehicles feature is the foundation of Wra9i.

Every document, maintenance record, expense and reminder belongs to a specific vehicle.

Users must be able to manage all their vehicles from one place.

---

# Feature Objective

Allow users to:

- Add vehicles
- View vehicles
- Edit vehicles
- Delete vehicles
- View complete vehicle information

The experience should be simple and require minimal effort.

---

# Why This Feature Exists

Without vehicles, the application has no data structure.

Every other feature depends on a vehicle.

Vehicles are the core entity of Wra9i.

---

# Target Users

Primary

- Personal vehicle owners
- Taxi drivers
- Truck owners

Future

- Fleet managers
- Families
- Companies

---

# User Stories

As a user,

I want to add my vehicle,

so I can manage its documents and maintenance.

---

As a taxi driver,

I want to monitor my taxi,

so I never forget important deadlines.

---

As a truck owner,

I want every expense linked to my truck,

so I know how much it costs me.

---

# Screens

Current MVP

Vehicle List

No Vehicles

Choose Vehicle Type

Add Vehicle

Vehicle Details

Edit Vehicle

Delete Confirmation

Vehicle Added Success

Future

Vehicle Statistics

Vehicle Timeline

Vehicle Photos

Vehicle Archive

---

# Supported Vehicle Types

Current

- Personal Car
- Taxi
- Truck

Future

- Motorcycle
- Van
- Bus
- Tractor
- Utility Vehicle
- Fleet Vehicle

---

# Vehicle Information

Minimum Information

Vehicle Type

Brand

Model

License Plate

Optional Information

Year

Color

Fuel Type

Transmission

VIN

Purchase Date

Purchase Price

Current Mileage

Notes

Vehicle Photo

---

# Business Rules

Every vehicle has a unique ID.

A vehicle may contain:

Documents

Maintenance

Expenses

Notifications

Deleting a vehicle deletes all related local data after confirmation.

No duplicate IDs.

---

# User Flow

Dashboard

↓

Vehicles

↓

Vehicle List

↓

Add Vehicle

↓

Save

↓

Success

↓

Vehicle Details

---

# Vehicle Lifecycle

Create

↓

Read

↓

Update

↓

Delete

---

# Dashboard Integration

Vehicle Count

Upcoming Maintenance

Upcoming Documents

Total Expenses

Recent Activity

---

# Related Features

Documents

Maintenance

Expenses

Notifications

Dashboard

---

# Validation Rules

Required

Vehicle Type

Brand

Model

License Plate

Validation

No empty required fields.

License plate format must be valid.

Year cannot be in the future.

Mileage cannot be negative.

Purchase price cannot be negative.

---

# Search

Users should be able to search by:

Brand

Model

License Plate

Vehicle Type

Future

VIN

Notes

---

# Sorting

Alphabetically

Recently Added

Oldest

Brand

Vehicle Type

Future

Most Expensive

Highest Mileage

---

# Filters

Current

Vehicle Type

Future

Fuel Type

Status

Brand

---

# Vehicle Status

Possible Status

Active

Maintenance Due

Document Expiring

Expired Document

Archived (Future)

Status should update automatically.

---

# Quick Actions

From Vehicle Details

Add Document

Add Maintenance

Add Expense

Edit Vehicle

Delete Vehicle

---

# Empty State

Illustration

Title

No vehicles yet

Description

Start by adding your first vehicle.

Primary Button

Ajouter un véhicule

---

# Loading State

Show skeleton cards.

Never leave the screen blank.

---

# Error State

Friendly error message.

Retry button.

Never expose technical errors.

---

# Notifications

Vehicle added.

Vehicle updated.

Upcoming maintenance.

Upcoming document expiration.

Vehicle deleted.

---

# Related Data

Vehicle

↓

Documents

↓

Maintenance

↓

Expenses

↓

Notifications

---

# Edge Cases

User has no vehicles.

Only one vehicle.

Many vehicles.

Duplicate license plate.

Very long notes.

Vehicle deleted while notifications exist.

Large amount of stored data.

---

# Security

Data stored locally.

No cloud.

No internet required.

Future

Encrypted local database.

---

# Performance

Vehicle list should load instantly.

Scrolling must remain smooth.

Search should be fast.

No duplicated rendering.

---

# Future Improvements

Vehicle photos.

Fuel tracking.

Mileage tracking.

Fuel consumption.

Resale value.

Vehicle timeline.

QR Code.

Import vehicle data.

Cloud Sync.

Fleet support.

---

# Success Metrics

Vehicles Added

Vehicles Edited

Vehicles Deleted

Average Vehicles Per User

Search Usage

Retention

---

# Dependencies

Required

Storage

Dashboard

Navigation

Notifications

Future

Cloud

OCR

Fleet

---

# Out of Scope

Fuel tracking

GPS

Live location

Driver behavior

Vehicle diagnostics

Cloud synchronization

Fleet

---

# Acceptance Criteria

Users can add a vehicle successfully.

Users can edit any vehicle.

Users can delete a vehicle after confirmation.

Vehicle list updates immediately.

Dashboard statistics update automatically.

No duplicate vehicles.

All validations work correctly.

Application remains fully functional offline.

Vehicle information persists after restarting the application.

No crashes occur during normal usage.

---

# Notes

The Vehicle feature is the foundation of Wra9i.

Every future feature should be connected to a vehicle whenever applicable.