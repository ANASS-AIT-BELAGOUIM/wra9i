# Wra9i Decisions

---

# Purpose

This document records all important product, design and technical decisions.

Every major decision must include:

- Date
- Decision
- Reason
- Impact
- Status

This document is the historical memory of the project.

Never delete old decisions.

If a decision changes, add a new entry instead of modifying history.

---

# Decision Template

## Decision

Date:

Category:

Status:

Decision:

Reason:

Impact:

Future Review:

---

# Categories

Possible categories:

- Product
- Technical
- Architecture
- UI
- UX
- Business
- Branding
- Performance
- Security
- Storage
- Notifications

---

# Status

Possible values:

- Active
- Deprecated
- Replaced
- Cancelled

---

# Decision Log

---

## Decision #001

Date

2026-07-06

Category

Product

Status

Active

Decision

The MVP will NOT include Login or Register.

Reason

The first version targets a single user using one phone.

Authentication adds unnecessary complexity before validating the product.

Impact

- Faster development
- Easier onboarding
- Fully offline experience

Future Review

When cloud synchronization begins.

---

## Decision #002

Date

2026-07-06

Category

Storage

Status

Active

Decision

Use AsyncStorage for the MVP.

Reason

Simple implementation.

Works offline.

Enough for validation.

Impact

No cloud.

No synchronization.

Future Review

Replace with SQLite when local data grows.

---

## Decision #003

Date

2026-07-06

Category

Architecture

Status

Active

Decision

The application follows a Local First architecture.

Reason

Users should always access their data even without internet.

Impact

All features must work offline.

Future Review

Cloud sync may be added later.

---

## Decision #004

Date

2026-07-06

Category

Product

Status

Active

Decision

The MVP supports only:

- Personal Car
- Taxi
- Truck

Reason

Focus on validating the product before expanding.

Impact

Motorcycles, buses and fleet vehicles will be introduced later.

Future Review

After collecting user feedback.

---

## Decision #005

Date

2026-07-06

Category

UI

Status

Active

Decision

The application language for the MVP is French.

Reason

French is commonly used in Moroccan administrative documents and vehicle-related services.

Impact

All interface text must be written in French.

Future Review

Arabic and English localization will be considered later.

---

## Decision #006

Date

2026-07-06

Category

Design

Status

Active

Decision

Use a centralized Design System.

Reason

Maintain visual consistency across all screens.

Impact

No hardcoded colors, spacing or typography.

Future Review

Review when adding tablet and web support.

---

## Decision #007

Date

2026-07-06

Category

Development

Status

Active

Decision

Every new feature must use reusable components whenever possible.

Reason

Reduce duplication.

Simplify maintenance.

Improve consistency.

Impact

Developers should search for existing components before creating new ones.

Future Review

Never.

---

## Decision #008

Date

2026-07-06

Category

Documentation

Status

Active

Decision

Project Brain is the single source of truth.

Reason

Keep product knowledge centralized.

Avoid repeated explanations to AI assistants and future developers.

Impact

Documentation must always stay synchronized with the codebase.

Future Review

Never.

---

## Decision #009

Date

2026-07-06

Category

AI

Status

Active

Decision

Every AI assistant must read Project Brain before writing code.

Reason

Ensure consistency across AI tools.

Impact

Less context repetition.

Lower token usage.

Better code quality.

Future Review

Never.

---

## Decision #010

Date

2026-07-06

Category

Product

Status

Active

Decision

The MVP must solve one problem extremely well before adding advanced features.

Reason

Validation is more important than feature quantity.

Impact

Future ideas remain in the roadmap until the MVP is validated.

Future Review

After reaching the first 1,000 active users.

---

# Decision Rules

Before adding a new decision ask:

- Is this a long-term decision?
- Will it affect future development?
- Should future developers know about it?

If YES,

record it here.

---

# Changing a Decision

Never overwrite history.

Instead:

1. Create a new decision.
2. Reference the previous one.
3. Explain why the change happened.

Project history must remain traceable.

---

# Final Rule

Every important product, technical or business decision must be documented before it is forgotten.

Good decisions create a better product.

Documented decisions create a better team.


## Decision #011

Date

2026-07-06

Category

Navigation

Status

Active

Decision

The MVP bottom navigation will use four main tabs:

- Dashboard
- Vehicles
- Notifications
- More

Reason

Profile and Settings are not daily-use screens.

Grouping them inside More keeps the bottom navigation cleaner and easier to scale.

Impact

Profile, Settings, Help, FAQ, Contact and About should be accessible from the More screen.

Future Review

When cloud accounts, premium features or fleet features are introduced.