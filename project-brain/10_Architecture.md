# Wra9i Architecture

---

# Purpose

This document describes the technical architecture of the Wra9i project.

Every developer and AI assistant must follow this architecture.

Do not change the architecture without updating this document.

---

# Architecture Philosophy

Wra9i follows these principles:

- Mobile First
- Offline First
- Local First
- Simple First
- Reusable Components
- Scalable Architecture

The MVP should remain simple while allowing future expansion.

---

# Technology Stack

## Mobile

- React Native
- Expo SDK 54
- TypeScript

---

## Navigation

- React Navigation
- Native Stack
- Bottom Tabs

---

## Storage

Current

- AsyncStorage

Future

- SQLite
- Cloud Sync

---

## State Management

Current MVP

- React Hooks
- Context API (if needed)

Future

- Zustand or Redux Toolkit (only if necessary)

Do not introduce global state libraries unless the project truly needs them.

---

# Folder Structure

The application follows a feature-based architecture.

```
src/

components/
screens/
navigation/
theme/
hooks/
services/
utils/
types/
assets/
```

---

# Layer Responsibilities

## Screens

Responsibilities

- Display UI
- Handle navigation
- Connect business logic

Screens should remain lightweight.

---

## Components

Responsibilities

Reusable UI only.

Examples

- Button
- Card
- Input
- Header
- EmptyState
- StatCard

Components must not contain business logic.

---

## Navigation

Contains:

- Stack Navigation
- Bottom Tabs
- Navigation Types

Navigation should remain centralized.

---

## Theme

Contains

- Colors
- Typography
- Shadows
- Radius
- Spacing
- Sizes

Never hardcode colors.

Always import from theme.

---

## Hooks

Reusable custom hooks.

Examples

- useStorage
- useNotifications

---

## Services

Business logic.

Examples

- VehicleService
- DocumentService
- NotificationService

Services should never contain UI.

---

## Utils

Pure helper functions.

Examples

- Date formatting
- Currency formatting
- Validation

---

## Types

Shared TypeScript types.

Interfaces.

Enums.

Models.

---

## Assets

Images

Icons

Fonts

Illustrations

---

# Data Flow

Current MVP

```
Screen

↓

Service

↓

AsyncStorage

↓

Service

↓

Screen
```

UI never communicates directly with storage.

Always go through services.

---

# Storage Strategy

Current

AsyncStorage

Data remains on the device.

No account required.

No internet required.

Future

SQLite

Cloud

Synchronization

---

# Notifications

Current

Local Notifications only.

Future

Cloud Notifications.

---

# Error Handling

Every operation should return:

Success

Failure

Validation Error

Unexpected Error

Never silently ignore errors.

---

# Performance Rules

Avoid unnecessary re-renders.

Keep components small.

Lazy load when appropriate.

Reuse components.

Avoid duplicated logic.

---

# Scalability

Architecture should support:

Future Login

Cloud Sync

OCR

AI

Fleet

Family Sharing

without requiring a full rewrite.

---

# Security

Current MVP

Local storage only.

No sensitive online data.

Future

Encrypted storage.

Authentication.

Cloud permissions.

---

# Dependency Rules

Before installing a new package ask:

Does Expo already provide this feature?

Can we build this ourselves?

Does this package reduce complexity?

Avoid unnecessary dependencies.

---

# Coding Standards

TypeScript Strict.

Functional Components.

Reusable Components.

Single Responsibility Principle.

Centralized Theme.

Consistent Naming.

---

# Naming Convention

Components

PascalCase

Example

VehicleCard.tsx

---

Hooks

camelCase

Example

useVehicle.ts

---

Screens

PascalCase

Example

VehicleDetailsScreen.tsx

---

Services

PascalCase

VehicleService.ts

---

Types

PascalCase

Vehicle.ts

Expense.ts

---

# Future Architecture

Version 2

SQLite

Authentication

Cloud

Version 3

Family Sharing

Version 4

Fleet Management

Web Platform

---

# Architecture Rule

When making technical decisions:

Prefer simplicity over complexity.

Prefer maintainability over shortcuts.

Prefer reusable code over duplicated code.

Every new feature must fit inside this architecture.

If not,

update the architecture before writing code.