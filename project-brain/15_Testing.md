# Wra9i Testing Guide

---

# Purpose

This document defines the testing process for the Wra9i project.

Every feature must be tested before being considered complete.

A feature is NOT finished when the code compiles.

A feature is finished when it works correctly for the user.

---

# Testing Philosophy

Quality comes before speed.

Every release should improve the application.

Never ship code that has not been tested.

---

# Testing Levels

Wra9i uses four testing levels.

1. Development Testing
2. Integration Testing
3. User Testing
4. Release Testing

---

# 1. Development Testing

Performed immediately after coding.

Developer Checklist

□ TypeScript passes.

□ No ESLint errors (if configured).

□ No console.log left.

□ No TODO left.

□ No unused imports.

□ No dead code.

□ No warnings caused by the new code.

---

# 2. Integration Testing

Verify that the new feature does not break existing functionality.

Check:

Navigation

Storage

Notifications

Dashboard

Theme

Reusable Components

Performance

---

# 3. User Testing

Real users must test the feature.

Observe:

Can they understand it?

Can they finish the task?

Where do they hesitate?

What confuses them?

Do not explain the interface during testing.

Observe first.

---

# 4. Release Testing

Before publishing a new version.

Checklist

□ Application launches correctly.

□ Splash works.

□ Onboarding works.

□ Dashboard loads.

□ Vehicles work.

□ Documents work.

□ Maintenance works.

□ Expenses work.

□ Notifications work.

□ No crashes.

---

# Testing Principles

Never assume.

Always verify.

If something looks correct,

test it anyway.

---

# Manual Testing

Every feature should be tested manually.

Example:

Vehicle

Create

Edit

Delete

Restart application

Verify data persistence

---

# Vehicle Testing Checklist

Add Vehicle

□ Required fields work.

□ Optional fields work.

□ Validation works.

□ Save works.

□ Vehicle appears in list.

□ Vehicle details open correctly.

Edit Vehicle

□ Information updates.

□ Changes persist.

Delete Vehicle

□ Confirmation dialog appears.

□ Vehicle disappears.

□ Related data remains consistent.

---

# Document Testing

Add Document

□ Type selection works.

□ Expiration date works.

□ Notes save correctly.

□ Status updates correctly.

□ PDF placeholder works.

Edit Document

□ Updates correctly.

Delete Document

□ Confirmation appears.

□ Document removed.

---

# Maintenance Testing

Add Maintenance

□ Save works.

□ Date validation works.

□ Cost validation works.

□ Vehicle history updates.

Edit Maintenance

□ Changes persist.

Delete Maintenance

□ Record removed correctly.

---

# Expense Testing

Add Expense

□ Amount validation.

□ Category selection.

□ Date selection.

□ Save.

Edit Expense

□ Changes saved.

Delete Expense

□ Confirmation.

□ Record removed.

---

# Notification Testing

Verify:

Upcoming reminder.

Expired reminder.

Reminder disappears after deletion.

Notification opens correct screen.

---

# Dashboard Testing

Verify:

Statistics update.

Counts update.

Recent reminders update.

No empty widgets after data changes.

---

# Offline Testing

Turn off internet.

Verify:

Everything still works.

No unexpected errors.

Data remains available.

---

# Data Persistence

Close the application.

Open again.

Verify:

Vehicles remain.

Documents remain.

Expenses remain.

Maintenance remains.

Settings remain.

---

# Performance Testing

Check:

Fast screen loading.

Smooth scrolling.

No lag.

No freezes.

No unnecessary loading.

---

# UI Testing

Verify:

Spacing.

Typography.

Colors.

Buttons.

Icons.

Dark text readability.

French text consistency.

---

# Regression Testing

Every new feature requires testing of:

Dashboard

Vehicles

Documents

Maintenance

Expenses

Notifications

Because new code may affect old functionality.

---

# User Acceptance Testing (UAT)

The MVP should be tested with real users.

Suggested participants

10 Personal Car owners

5 Taxi drivers

5 Truck drivers

Collect feedback.

Improve.

Repeat.

---

# Bug Severity

Critical

Application crashes.

High

Feature unusable.

Medium

Incorrect behavior.

Low

Visual issue.

---

# Testing Log

Example

Date

Feature

Tester

Result

Bug Found

Status

Maintain a history of testing sessions.

---

# Definition of Done

A feature is considered DONE only if:

□ Code completed.

□ TypeScript passes.

□ Manual testing completed.

□ Regression testing completed.

□ Documentation updated.

□ No critical bugs remain.

Only then can the feature be marked as complete.

---

# Final Rule

Never confuse:

"Code finished"

with

"Feature finished"

A feature is finished only after successful testing.