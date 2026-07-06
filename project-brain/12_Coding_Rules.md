# Wra9i Coding Rules

---

# Purpose

This document defines the coding standards for the Wra9i project.

Every developer and AI assistant must follow these rules.

The objective is to keep the codebase clean, maintainable, scalable and consistent.

---

# Core Principles

Every line of code should follow these principles:

- Simplicity
- Readability
- Maintainability
- Reusability
- Consistency
- Performance

If there are multiple solutions, choose the simplest one.

---

# TypeScript

Always use TypeScript.

Never disable TypeScript errors.

Avoid using:

- any
- @ts-ignore
- @ts-nocheck

Instead:

- Create proper interfaces.
- Create proper types.
- Fix the real issue.

---

# Components

Components should have only one responsibility.

Good examples:

- AppButton
- AppCard
- VehicleCard
- ExpenseCard

Bad examples:

One component handling:

- UI
- Storage
- Navigation
- Business Logic

Split responsibilities.

---

# Screens

Screens should:

- Display UI
- Call hooks
- Navigate

Screens should NOT:

- Access AsyncStorage directly.
- Contain business logic.
- Duplicate reusable components.

---

# Services

Business logic belongs inside services.

Services are responsible for:

- Create
- Read
- Update
- Delete
- Validation
- Data preparation

Services must not contain UI.

---

# Hooks

Use hooks for reusable logic.

Example:

useVehicles()

instead of repeating the same logic in multiple screens.

---

# Storage

Never access AsyncStorage directly from screens.

Correct flow:

Screen

↓

Hook

↓

Service

↓

Storage

---

# Theme

Never hardcode:

Colors

Fonts

Spacing

Radius

Shadow

Always import them from:

theme/

---

# Styling

Preferred order:

Theme

↓

StyleSheet

↓

Inline style (only if absolutely necessary)

Avoid large inline styles.

---

# Naming

Use clear English names.

Good:

VehicleCard

ExpenseHistory

NotificationItem

Bad:

Card1

Data

Temp

Test

X

---

# Functions

Functions should do one thing.

Prefer:

calculateTotalExpenses()

instead of:

doEverything()

---

# File Size

Recommended:

Component

Less than 200 lines

Screen

Less than 300 lines

Service

Less than 300 lines

If a file becomes too large,

split it.

---

# Imports

Organize imports.

Recommended order:

React

Libraries

Components

Hooks

Services

Types

Theme

Utils

---

# Comments

Write comments only when they explain WHY.

Do not comment obvious code.

Good:

// Calculate remaining days before expiration.

Bad:

// Create variable.

---

# Constants

Never repeat magic values.

Bad:

```ts
if(days <= 30)
```

Good:

```ts
const EXPIRATION_WARNING_DAYS = 30;
```

---

# Reusability

Before creating a new component ask:

Can an existing component be reused?

Avoid duplicate components.

---

# Error Handling

Every operation should handle:

Success

Validation Error

Unexpected Error

Display meaningful error messages.

Never fail silently.

---

# Forms

Every form must validate:

Required fields

Dates

Numbers

Selection fields

Show validation messages.

---

# Notifications

Notification logic should remain centralized.

Do not duplicate notification scheduling.

---

# Performance

Avoid unnecessary renders.

Use memoization only when needed.

Keep components lightweight.

Remove unused code.

---

# Dependencies

Before installing a package ask:

Does Expo already provide this?

Can we implement it ourselves?

Will this package simplify the project?

Avoid unnecessary dependencies.

---

# Git

One feature per commit.

Write meaningful commit messages.

Examples:

feat: add vehicle details screen

fix: maintenance reminder calculation

refactor: simplify vehicle service

Avoid:

update

changes

fix

test

---

# Code Reviews

Before considering a task complete:

TypeScript passes.

Expo Doctor passes (when dependencies change).

No console.log left.

No TODO left.

No dead code.

No duplicated logic.

---

# MVP Rules

Do NOT add:

Login

Register

Cloud Sync

OCR

AI

Fleet

Payments

unless explicitly requested.

Keep the MVP focused.

---

# Documentation

Whenever a major feature changes:

Update:

Project Brain

Roadmap

Decisions

Architecture

if necessary.

Documentation must always match the code.

---

# Final Rule

Readable code is better than clever code.

Future developers — including yourself — should understand the code six months later without needing explanations.