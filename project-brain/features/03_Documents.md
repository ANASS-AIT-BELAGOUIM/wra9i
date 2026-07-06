# Documents

---

# Purpose

The Documents feature allows users to store, organize and monitor all documents related to their vehicles.

The main objective is to prevent users from forgetting expiration dates and to keep every important document linked to its vehicle.

---

# Feature Objective

Allow users to:

- Add documents
- View documents
- Edit documents
- Delete documents
- Track expiration dates
- Receive reminders before expiration

Everything should remain organized inside the selected vehicle.

---

# Why This Feature Exists

Many Moroccan drivers forget to renew important vehicle documents.

This may lead to:

- Fines
- Vehicle immobilization
- Administrative problems
- Stress

Wra9i reduces these risks by organizing documents and sending reminders.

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

As a vehicle owner,

I want to save my insurance information,

so I never forget its expiration date.

---

As a taxi driver,

I want all my vehicle documents in one place,

so I can quickly access them whenever needed.

---

As a truck owner,

I want reminders before every important expiration,

so I avoid delays and penalties.

---

# Screens

Current MVP

Documents List

No Documents

Add Document

Upload PDF Placeholder

View Document

Edit Document

Delete Confirmation

Document Added Success

Future

OCR Scanner

Document Sharing

Cloud Backup

Document Timeline

---

# Supported Document Types

Insurance

Registration Card

Technical Inspection

Driving Authorization

Transport Permit

Road Tax

Other

Future

Custom document types.

---

# Document Information

Required

Vehicle

Document Type

Expiration Date

Optional

Document Number

Issuer

Status

Notes

PDF Placeholder

---

# Business Rules

Every document belongs to one vehicle.

A vehicle may contain multiple documents.

Expiration date is mandatory.

Status updates automatically based on expiration.

Deleted documents cannot generate notifications.

---

# Document Status

Current

Up to Date

Expiring Soon

Expired

Not Applicable

Status should update automatically.

---

# User Flow

Dashboard

↓

Vehicle Details

↓

Documents

↓

Add Document

↓

Save

↓

Success

↓

Documents List

---

# Validation Rules

Required

Vehicle

Document Type

Expiration Date

Validation

Expiration date cannot be empty.

Document type required.

Notes maximum length.

Status calculated automatically.

---

# Dashboard Integration

Dashboard should display:

Expiring documents.

Expired documents.

Document count.

Upcoming reminders.

---

# Search

Search by

Document Type

Document Number

Vehicle

Issuer

Future

Notes

---

# Sorting

Expiration Date

Recently Added

Oldest

Document Type

Status

---

# Filters

Vehicle

Status

Document Type

Expiration Month

---

# Reminder Rules

Local notifications only.

Suggested reminders:

30 days before expiration.

15 days before expiration.

7 days before expiration.

1 day before expiration.

Expiration day.

Future

User customizable reminders.

---

# Upload

Current MVP

PDF Placeholder only.

Future

PDF upload.

Camera scan.

OCR.

Cloud storage.

---

# Empty State

Illustration.

Title

No documents yet.

Description

Add your first document.

Primary Button

Ajouter un document.

---

# Loading State

Display loading indicator.

Never freeze the screen.

---

# Error State

Friendly message.

Retry button.

No technical errors shown.

---

# Related Features

Vehicles

Notifications

Dashboard

Profile

Future OCR

---

# Related Data

Vehicle

↓

Documents

↓

Notifications

---

# Edge Cases

Vehicle deleted.

Expired document.

Very old expiration date.

Duplicate document number.

No notifications permission.

Large number of documents.

---

# Security

Current MVP

Stored locally.

No cloud.

Future

Encrypted local storage.

Cloud synchronization.

---

# Performance

Fast loading.

Instant filtering.

Smooth scrolling.

Minimal storage usage.

---

# Future Improvements

OCR.

Camera scanning.

Automatic expiration detection.

Cloud backup.

Document sharing.

PDF viewer.

Multi-file attachments.

---

# Success Metrics

Documents Added

Documents Updated

Documents Deleted

Reminder Open Rate

Expired Documents Reduced

Average Documents Per Vehicle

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

---

# Out of Scope

OCR

Cloud Upload

Document Sharing

Automatic Government Verification

Digital Signature

Online Renewal

---

# Acceptance Criteria

Users can add a document.

Users can edit a document.

Users can delete a document.

Documents are linked to the correct vehicle.

Expiration status updates automatically.

Reminders are created correctly.

Dashboard statistics update.

All information persists after restarting the application.

The feature works completely offline.

No crashes occur.

---

# Notes

The Documents feature is one of the core pillars of Wra9i.

Its primary mission is not storing files.

Its primary mission is preventing users from missing important vehicle document deadlines.