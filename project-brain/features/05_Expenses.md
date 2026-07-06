# Expenses

---

# Purpose

The Expenses feature allows users to record, organize and analyze all vehicle-related expenses.

Its objective is to help users understand the real cost of owning and maintaining their vehicles.

---

# Feature Objective

Allow users to:

- Add expenses
- View expense history
- Edit expenses
- Delete expenses
- Categorize expenses
- Monitor spending over time

---

# Why This Feature Exists

Many vehicle owners know they spend money on their vehicles, but they rarely know exactly how much.

Without proper tracking:

- Costs become difficult to control.
- Unexpected expenses accumulate.
- Maintenance budgets are inaccurate.

Wra9i helps users make informed financial decisions.

---

# Target Users

Primary

- Personal vehicle owners
- Taxi drivers
- Truck owners

Future

- Families
- Fleet managers
- Companies

---

# User Stories

As a vehicle owner,

I want to record every expense,

so I know how much my vehicle costs me.

---

As a taxi driver,

I want to monitor my daily operating costs,

so I can improve profitability.

---

As a truck owner,

I want to track all repair expenses,

so I can better manage my business.

---

# Screens

Current MVP

Expenses List

No Expenses

Add Expense

Expense Details

Edit Expense

Delete Confirmation

Expense Added Success

Future

Expense Reports

Expense Charts

Monthly Summary

Annual Summary

---

# Expense Categories

Fuel

Maintenance

Insurance

Technical Inspection

Registration

Taxes

Parking

Car Wash

Tires

Repairs

Accessories

Fines

Tolls

Other

Future

Custom categories.

---

# Expense Information

Required

Vehicle

Category

Amount

Date

Optional

Title

Description

Payment Method

Invoice Placeholder

Notes

---

# Business Rules

Every expense belongs to one vehicle.

Expenses cannot exist without a vehicle.

Amount must always be positive.

Deleting an expense updates all statistics.

---

# User Flow

Dashboard

↓

Vehicle Details

↓

Expenses

↓

Add Expense

↓

Save

↓

Success

↓

Expenses List

---

# Validation Rules

Required

Vehicle

Category

Amount

Date

Validation

Amount must be greater than zero.

Date cannot be empty.

Category required.

Title maximum length.

Notes maximum length.

---

# Dashboard Integration

Dashboard should display

Total Expenses

Monthly Expenses

Recent Expenses

Average Expense

---

# Search

Search by

Title

Category

Vehicle

Notes

Future

Payment Method

---

# Sorting

Newest

Oldest

Highest Amount

Lowest Amount

Category

---

# Filters

Vehicle

Category

Month

Year

Amount Range

Future

Payment Method

---

# Statistics

Current MVP

Total Expenses

Monthly Expenses

Vehicle Expenses

Future

Weekly Expenses

Yearly Expenses

Average Monthly Cost

Expense Distribution

Category Breakdown

---

# Payment Methods

Current

Cash

Bank Card

Bank Transfer

Other

Future

Custom payment methods.

---

# Empty State

Illustration

Title

No expenses yet.

Description

Track your first vehicle expense.

Primary Button

Ajouter une dépense

---

# Loading State

Display loading indicator.

Never freeze the interface.

---

# Error State

Friendly message.

Retry button.

Avoid technical messages.

---

# Related Features

Vehicles

Dashboard

Maintenance

Notifications

Future Reports

---

# Related Data

Vehicle

↓

Expenses

↓

Dashboard Statistics

---

# Edge Cases

Vehicle deleted.

Very large amount.

Zero amount.

Expense in the future.

Duplicate expense.

Many expenses.

---

# Security

Current MVP

Stored locally.

Offline only.

Future

Encrypted storage.

Cloud synchronization.

---

# Performance

Fast loading.

Instant search.

Smooth scrolling.

Fast statistics calculation.

---

# Future Improvements

Charts

Expense Reports

PDF Export

Excel Export

Recurring Expenses

Budget Planning

Fuel Consumption

Cost Per Kilometer

AI Spending Analysis

Financial Insights

---

# Success Metrics

Expenses Added

Expenses Updated

Expenses Deleted

Average Expenses Per Vehicle

Monthly Tracking Rate

Retention

---

# Dependencies

Vehicles

Dashboard

Storage

Future

Cloud

AI

Reports

Fleet

---

# Out of Scope

Bank Synchronization

Online Payments

Automatic Expense Detection

Accounting Integration

Invoice OCR

Cloud Sync

Fleet Accounting

---

# Acceptance Criteria

Users can add an expense.

Users can edit an expense.

Users can delete an expense.

Expenses belong to the correct vehicle.

Dashboard statistics update automatically.

Search and filters work correctly.

Expense history persists after restarting the application.

The feature works completely offline.

No crashes occur.

---

# Notes

Expenses are one of the strongest engagement features in Wra9i.

The more expenses users record, the more valuable the application becomes.

Future versions should transform Wra9i into a complete vehicle financial management tool.

Vehicle expenses should always be easy to understand, analyze and review.