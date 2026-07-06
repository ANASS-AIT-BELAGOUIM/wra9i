# Wra9i Bug Tracking

---

# Purpose

This document tracks all known bugs in the Wra9i project.

Every bug should be documented until it is resolved.

Never rely on memory.

Every reported issue must be recorded.

---

# Bug Philosophy

Bugs are normal.

Ignoring bugs is not.

Every bug is an opportunity to improve the product.

---

# Bug Status

Every bug must have one of these statuses.

## New

Recently discovered.

Not yet investigated.

---

## Confirmed

The bug has been reproduced.

The cause is still unknown.

---

## In Progress

A fix is currently being developed.

---

## Testing

The fix has been implemented.

Waiting for validation.

---

## Fixed

Bug solved.

Verified.

---

## Closed

Released to users.

No further action required.

---

## Rejected

Not actually a bug.

Expected behavior.

---

# Priority Levels

## P0 — Critical

Application crashes.

Data loss.

Corrupted storage.

Navigation completely broken.

Must be fixed immediately.

---

## P1 — High

Core feature unusable.

Users cannot continue.

Fix before next release.

---

## P2 — Medium

Feature works but incorrectly.

Fix soon.

---

## P3 — Low

Minor visual issue.

Minor UX issue.

Fix when convenient.

---

## P4 — Enhancement

Not really a bug.

Possible improvement.

Can be added to Backlog.

---

# Bug Template

Bug ID:

Date:

Reporter:

Category:

Priority:

Status:

Version:

Screen:

Description:

Steps to Reproduce:

Expected Result:

Actual Result:

Root Cause:

Solution:

Fixed By:

Fixed Date:

Notes:

---

# Bug Categories

Navigation

Storage

UI

UX

Performance

Notifications

Documents

Vehicles

Maintenance

Expenses

Dashboard

Profile

Settings

Permissions

Other

---

# Example Bug

---

## Bug #001

Date

2026-07-10

Reporter

Anass

Category

Vehicles

Priority

P1

Status

Fixed

Version

0.1.0

Screen

Add Vehicle

Description

Saving a new vehicle sometimes creates duplicate records.

Steps

1. Open Add Vehicle.
2. Fill the form.
3. Tap Save multiple times quickly.

Expected Result

One vehicle created.

Actual Result

Multiple vehicles created.

Root Cause

Save button was not disabled during the request.

Solution

Disable button while saving.

Fixed By

Anass

Fixed Date

2026-07-10

Notes

Regression test completed successfully.

---

# Reproduction Rules

A bug is not considered confirmed until it can be reproduced.

Always record:

Device

Android Version

Expo Version

Application Version

Steps

Frequency

Example:

Always

Sometimes

Rare

Unable to reproduce

---

# Screenshots

Whenever possible attach:

Screenshot

Screen recording

Error message

Console log

Crash log

---

# Root Cause Analysis

Never stop at:

"It doesn't work."

Find:

Why it happened.

How it happened.

How to prevent it.

---

# Regression Testing

Every bug fix requires testing related features.

Example

Fixing Vehicle Storage

Test:

Vehicle List

Vehicle Details

Dashboard

Notifications

Persistence

Never assume only one screen is affected.

---

# Release Checklist

Before every release verify:

No P0 bugs.

No P1 bugs.

No data loss.

No crashes.

No broken navigation.

P2 and P3 bugs may be postponed if they do not affect core functionality.

---

# Known Issues

Current Version

No known issues.

Update this section whenever a recurring issue appears.

---

# Bug Metrics

Track:

Total Bugs

Open Bugs

Closed Bugs

Critical Bugs

Average Fix Time

Recurring Bugs

These metrics help measure product quality over time.

---

# Lessons Learned

After fixing important bugs ask:

Why did this happen?

How could it have been prevented?

Should we improve testing?

Should we improve architecture?

Document important lessons.

---

# Final Rule

Never delete old bugs.

Keep the complete history.

A solved bug is valuable knowledge for future development.