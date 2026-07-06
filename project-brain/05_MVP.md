# Wra9i MVP

## Purpose

This document defines the exact scope of the first public version of Wra9i.

Everything inside this document belongs to the MVP.

Everything outside this document should NOT be implemented unless explicitly approved.

---

# MVP Objective

Validate that Moroccan drivers find value in organizing their vehicles using Wra9i.

The objective is NOT to build the final product.

The objective is to validate the idea as quickly as possible.

---

# MVP Principles

The MVP must be:

- Simple
- Fast
- Offline
- Reliable
- Easy to understand

---

# Authentication

Current Status

❌ No Login

❌ No Register

Reason

The MVP is designed for a single user on a single phone.

Authentication will be introduced after validating the product.

---

# Internet Connection

Current Status

Offline First

Internet is NOT required.

The application must work without any network connection.

---

# Data Storage

Current

AsyncStorage

Future

SQLite

Cloud Sync

---

# Vehicle Types

Supported

✅ Personal Car

✅ Taxi

✅ Truck

Future

Motorcycle

Bus

Van

Fleet

---

# Included Features

Dashboard

- Vehicle overview
- Upcoming reminders
- Quick statistics

Vehicles

- Add vehicle
- Edit vehicle
- Delete vehicle
- Vehicle details

Documents

- Add document
- Edit document
- Delete document
- PDF placeholder
- Expiration date

Maintenance

- Add maintenance
- Edit maintenance
- Delete maintenance
- Maintenance history

Expenses

- Add expense
- Edit expense
- Delete expense
- Expense history

Notifications

- Reminder list
- Upcoming reminders

Profile

- Basic profile screen

Settings

- Application settings
- Notification settings

---

# Screens

Splash

Onboarding

Notification Permission

Dashboard

Vehicle Screens

Document Screens

Maintenance Screens

Expense Screens

Notification Screens

Profile

Settings

Loading

Empty States

Error States

---

# NOT Included

The following features are NOT allowed in the MVP.

Login

Register

Cloud Sync

OCR

AI Assistant

Family Sharing

Fleet Management

Payments

Online Backup

Website

Business Dashboard

Analytics Dashboard

Subscriptions

---

# Design Rules

French interface

White background

Rounded cards

Soft shadows

Blue accents

Green accents

Consistent spacing

Reusable components

---

# Technical Stack

React Native

Expo

TypeScript

React Navigation

AsyncStorage

Centralized Theme

Reusable Components

---

# Success Criteria

The MVP succeeds if users can:

Add a vehicle.

Add documents.

Track maintenance.

Track expenses.

Receive reminders.

Continue using the application after several weeks.

---

# MVP Completion Checklist

Navigation

Dashboard

Vehicles

Documents

Maintenance

Expenses

Notifications

Profile

Settings

Reusable Components

Theme

TypeScript Validation

Expo Doctor

Testing

---

# Product Rule

Whenever a new feature is requested, ask:

"Does this help validate the MVP?"

If the answer is NO,

do not implement it yet.

Keep the MVP focused.