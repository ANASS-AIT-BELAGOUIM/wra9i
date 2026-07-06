# Maintenance

---

# Purpose

The Maintenance feature helps users keep their vehicles in good condition by tracking maintenance history, scheduling future services and receiving reminders.

Its objective is to reduce unexpected breakdowns, extend vehicle lifespan and help users plan maintenance on time.

---

# Feature Objective

Allow users to:

- Add maintenance records
- View maintenance history
- Edit maintenance records
- Delete maintenance records
- Schedule future maintenance
- Receive maintenance reminders

---

# Why This Feature Exists

Many vehicle owners forget regular maintenance.

Examples:

- Oil change
- Brake inspection
- Tire replacement
- Battery replacement

Missing maintenance often leads to:

- Expensive repairs
- Vehicle breakdowns
- Reduced safety
- Lower resale value

Wra9i helps users stay proactive instead of reactive.

---

# Target Users

Primary

- Personal vehicle owners
- Taxi drivers
- Truck owners

Future

- Fleet managers
- Companies

---

# User Stories

As a driver,

I want to record every maintenance operation,

so I always know what has been done.

---

As a taxi driver,

I want reminders before my next oil change,

so I avoid damaging my engine.

---

As a truck owner,

I want a complete maintenance history,

so I can better manage repair costs.

---

# Screens

Current MVP

Maintenance List

No Maintenance

Add Maintenance

Maintenance Details

Edit Maintenance

Delete Confirmation

Maintenance Added Success

Reminder Screen

Future

Maintenance Calendar

Maintenance Timeline

Service Statistics

Maintenance Reports

---

# Maintenance Types

Oil Change

Oil Filter

Air Filter

Fuel Filter

Cabin Filter

Brake Pads

Brake Discs

Battery

Tires

Wheel Alignment

Timing Belt

Engine Service

Transmission Service

Cooling System

Suspension

General Inspection

Other

Future

Custom maintenance types.

---

# Maintenance Information

Required

Vehicle

Maintenance Type

Date

Optional

Mileage

Cost

Garage

Technician

Next Maintenance Date

Next Maintenance Mileage

Invoice Placeholder

Notes

---

# Business Rules

Every maintenance record belongs to one vehicle.

A vehicle may contain unlimited maintenance records.

Maintenance history should never be automatically deleted.

Deleting a maintenance record removes its future reminder.

---

# User Flow

Dashboard

↓

Vehicle Details

↓

Maintenance

↓

Add Maintenance

↓

Save

↓

Success

↓

Maintenance List

---

# Validation Rules

Required

Vehicle

Maintenance Type

Date

Validation

Date cannot be empty.

Mileage cannot be negative.

Cost cannot be negative.

Next maintenance date must be after maintenance date.

---

# Dashboard Integration

Dashboard should display

Upcoming maintenance

Overdue maintenance

Recent maintenance

Maintenance count

---

# Search

Search by

Maintenance Type

Garage

Vehicle

Technician

Future

Notes

---

# Sorting

Newest

Oldest

Highest Cost

Lowest Cost

Upcoming

---

# Filters

Vehicle

Maintenance Type

Year

Garage

Status

---

# Reminder Rules

Suggested reminders

30 days before

15 days before

7 days before

1 day before

Maintenance day

Future

Mileage-based reminders

Custom reminder intervals

---

# Maintenance Status

Possible Status

Completed

Upcoming

Due Soon

Overdue

Status updates automatically.

---

# Cost Tracking

Each maintenance record may include:

Labor Cost

Parts Cost

Total Cost

Future

Detailed invoice breakdown

---

# Empty State

Illustration

Title

No maintenance records yet.

Description

Track your first maintenance.

Primary Button

Ajouter un entretien

---

# Loading State

Show loading indicator.

Never freeze the interface.

---

# Error State

Friendly message.

Retry button.

Avoid technical messages.

---

# Related Features

Vehicles

Expenses

Dashboard

Notifications

Future Reports

---

# Related Data

Vehicle

↓

Maintenance

↓

Notifications

↓

Expenses

---

# Edge Cases

Vehicle deleted.

Maintenance without cost.

Maintenance without mileage.

Very old maintenance date.

Future maintenance scheduled years ahead.

Duplicate maintenance entries.

---

# Security

Current MVP

Stored locally.

Offline only.

Future

Encrypted local database.

Cloud synchronization.

---

# Performance

Fast loading.

Instant filtering.

Smooth scrolling.

Low memory usage.

---

# Future Improvements

Maintenance Calendar

Recurring Maintenance

Garage Directory

Invoice Upload

OCR Invoice Scanner

Maintenance Reports

AI Maintenance Suggestions

Predictive Maintenance

Mileage Tracking

---

# Success Metrics

Maintenance Records Added

Maintenance Records Updated

Reminder Engagement

Average Maintenance Cost

Average Maintenance Per Vehicle

Maintenance Completion Rate

---

# Dependencies

Vehicles

Notifications

Dashboard

Storage

Future

OCR

Cloud

AI

Fleet

---

# Out of Scope

Garage Booking

Online Repair Requests

Vehicle Diagnostics

OBD Integration

Automatic Mileage Detection

Cloud Sync

Fleet Maintenance

---

# Acceptance Criteria

Users can add maintenance.

Users can edit maintenance.

Users can delete maintenance.

Maintenance belongs to the correct vehicle.

Upcoming reminders are generated correctly.

Dashboard updates automatically.

Maintenance history remains after restarting the application.

The feature works completely offline.

No crashes occur.

---

# Notes

Maintenance is one of the most valuable features of Wra9i.

Helping users maintain their vehicles on time creates long-term engagement and builds trust in the application.

Future versions should make Wra9i a complete maintenance companion for every vehicle owner.