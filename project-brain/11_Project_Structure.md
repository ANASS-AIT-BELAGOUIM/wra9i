# Wra9i Project Structure

---

# Purpose

This document defines how the Wra9i codebase should be organized.

Every developer and AI assistant must follow this structure when creating, editing or moving files.

The goal is to keep the project clean, predictable and easy to scale.

---

# Main Source Folder

All application source code should live inside:

```text
src/
```

The root folder should contain only project configuration files.

---

# Recommended Structure

```text
src/
│
├── assets/
├── components/
├── hooks/
├── navigation/
├── screens/
├── services/
├── storage/
├── theme/
├── types/
└── utils/
```

---

# Folder Responsibilities

## assets/

Contains static files used by the application.

Examples:

```text
src/assets/
├── images/
├── icons/
└── illustrations/
```

Allowed:

- Logo
- App icons
- Illustrations
- Placeholder images

Not allowed:

- Business logic
- Components
- Screens

---

## components/

Contains reusable UI components.

Examples:

```text
src/components/
├── AppButton.tsx
├── AppCard.tsx
├── AppHeader.tsx
├── AppInput.tsx
├── EmptyState.tsx
├── StatCard.tsx
└── ConfirmDialog.tsx
```

Rules:

- Components must be reusable.
- Components must not contain business logic.
- Components must use the centralized theme.
- Components must not directly read or write storage.
- Components should receive data through props.

Good example:

```text
<AppButton title="Ajouter" onPress={handleAdd} />
```

Bad example:

```text
AppButton directly saves a vehicle to AsyncStorage.
```

---

## hooks/

Contains reusable React hooks.

Examples:

```text
src/hooks/
├── useVehicles.ts
├── useDocuments.ts
├── useMaintenance.ts
├── useExpenses.ts
└── useNotifications.ts
```

Rules:

- Hooks can manage reusable screen logic.
- Hooks can call services.
- Hooks should not contain UI.
- Hooks should return data, loading state, errors and actions.

Example hook return shape:

```ts
{
  data,
  loading,
  error,
  refresh,
  create,
  update,
  remove
}
```

---


## navigation/

Contains all navigation configuration.

Examples:

```text
src/navigation/
├── AppNavigator.tsx
├── BottomTabs.tsx
└── types.ts
```

Rules:

- Navigation must remain centralized.
- Screens should not define global navigation stacks.
- Route names should be typed.
- Login/Register must not be active in the MVP flow.
- Bottom navigation must contain only the most frequently used sections.
- Less frequently used screens should be grouped inside the More screen.

---

Current MVP Flow

```text
Splash
↓
Onboarding 1
↓
Onboarding 2
↓
Onboarding 3
↓
Notification Permission
↓
Dashboard
↓
Bottom Tabs
```

---

Current MVP Bottom Tabs

```text
Dashboard
Vehicles
Notifications
More
```

---

More Screen

The More screen groups secondary sections of the application.

Current content:

```text
More
├── Profile
├── Settings
├── Help / FAQ
├── Contact
└── About
```

Future additions:

```text
More
├── Language
├── Theme
├── Backup
├── Cloud Sync
├── Premium
├── Security
├── Connected Devices
└── Developer Options
```

Navigation Principle

The Bottom Tabs should always remain simple.

Only the most frequently used features belong there.

Secondary features should be grouped under the More screen to keep the interface clean and scalable.


## screens/

Contains screen-level components.

Recommended structure:

```text
src/screens/
├── onboarding/
├── dashboard/
├── vehicles/
├── documents/
├── maintenance/
├── expenses/
├── notifications/
├── profile/
├── settings/
└── errors/
```

Rules:

- Each screen should represent one page.
- Screens can call hooks.
- Screens can navigate.
- Screens should stay readable.
- Screens should reuse components.
- Screens should avoid duplicated UI patterns.

Example:

```text
src/screens/vehicles/
├── VehicleListScreen.tsx
├── VehicleDetailsScreen.tsx
├── AddVehicleScreen.tsx
└── EditVehicleScreen.tsx
```

---

## services/

Contains business logic.

Examples:

```text
src/services/
├── vehicleService.ts
├── documentService.ts
├── maintenanceService.ts
├── expenseService.ts
└── notificationService.ts
```

Responsibilities:

- Create records
- Update records
- Delete records
- Read records
- Validate business rules
- Prepare data before storage

Rules:

- Services must not contain UI.
- Services must not import React components.
- Services can use storage utilities.
- Services should return predictable results.

---

## storage/

Contains local storage implementation.

Examples:

```text
src/storage/
├── keys.ts
├── asyncStorage.ts
└── migrations.ts
```

Current MVP:

- AsyncStorage

Future:

- SQLite

Rules:

- Screens should not use AsyncStorage directly.
- Services should use storage helpers.
- Storage keys must be centralized.
- Data migration logic should live here.

Example:

```ts
export const STORAGE_KEYS = {
  VEHICLES: "wra9i:vehicles",
  DOCUMENTS: "wra9i:documents",
  MAINTENANCE: "wra9i:maintenance",
  EXPENSES: "wra9i:expenses",
};
```

---

## theme/

Contains visual design tokens.

Examples:

```text
src/theme/
├── colors.ts
├── typography.ts
├── spacing.ts
├── radii.ts
├── shadows.ts
├── sizes.ts
└── index.ts
```

Rules:

- Never hardcode colors inside screens.
- Use theme spacing instead of random numbers when possible.
- Keep design consistent.
- All reusable components should use theme values.

Current colors:

```ts
primaryBlue: "#1677FF"
secondaryGreen: "#25B26B"
darkText: "#0D2B45"
lightBackground: "#F6F8FB"
```

---

## types/

Contains shared TypeScript types.

Examples:

```text
src/types/
├── vehicle.ts
├── document.ts
├── maintenance.ts
├── expense.ts
├── notification.ts
└── navigation.ts
```

Rules:

- Shared types should live here.
- Avoid duplicate interfaces across screens.
- Update types when data structure changes.

Example:

```ts
export type VehicleType = "personal_car" | "taxi" | "truck";

export interface Vehicle {
  id: string;
  type: VehicleType;
  brand: string;
  model: string;
  registrationNumber?: string;
  createdAt: string;
  updatedAt: string;
}
```

---

## utils/

Contains pure helper functions.

Examples:

```text
src/utils/
├── date.ts
├── currency.ts
├── validation.ts
├── formatters.ts
└── ids.ts
```

Rules:

- Utils must be pure when possible.
- Utils should not depend on UI.
- Utils should not access storage directly.
- Utils should be easy to test.

Examples:

```ts
formatCurrency(250, "MAD")
formatDate("2026-07-06")
isExpired(date)
daysUntil(date)
```

---

# Screen Naming Rules

Use PascalCase.

Examples:

```text
DashboardScreen.tsx
VehicleListScreen.tsx
AddVehicleScreen.tsx
EditVehicleScreen.tsx
DocumentDetailsScreen.tsx
```

Avoid:

```text
dashboard.tsx
vehiculePage.tsx
screen1.tsx
```

---

# Component Naming Rules

Use PascalCase.

Examples:

```text
AppButton.tsx
VehicleCard.tsx
DocumentCard.tsx
ExpenseCard.tsx
```

---

# Service Naming Rules

Use camelCase file names.

Examples:

```text
vehicleService.ts
documentService.ts
expenseService.ts
```

---

# Hook Naming Rules

Hooks must start with `use`.

Examples:

```text
useVehicles.ts
useDocuments.ts
useExpenses.ts
```

---

# Type Naming Rules

Use descriptive names.

Examples:

```ts
Vehicle
VehicleType
VehicleDocument
MaintenanceRecord
Expense
Reminder
```

---

# Feature Organization Rule

For small features, keep files in existing folders.

For larger features, use feature folders inside screens and services.

Example:

```text
src/screens/vehicles/
src/services/vehicleService.ts
src/hooks/useVehicles.ts
src/types/vehicle.ts
```

Do not create random folders without a clear reason.

---

# Import Rules

Prefer clean and readable imports.

Good:

```ts
import { colors } from "../theme";
import { Vehicle } from "../types/vehicle";
```

Avoid deeply nested confusing imports when possible.

---

# File Responsibility Rule

Each file should have one clear responsibility.

If a file becomes too large, split it.

Examples:

- UI component
- Screen
- Hook
- Service
- Type
- Utility

Do not mix all responsibilities inside one file.

---

# MVP Restriction

The following folders should NOT be added for MVP unless explicitly approved:

```text
api/
auth/
cloud/
payments/
subscriptions/
fleet/
```

Reason:

These belong to future versions.

---

# Future Structure

When Wra9i adds cloud features, future folders may include:

```text
src/api/
src/auth/
src/database/
src/sync/
src/modules/
```

Do not add these now unless the MVP scope changes.

---

# Project Structure Rule

When adding a new file, ask:

1. Is this a screen?
2. Is this a reusable component?
3. Is this business logic?
4. Is this storage logic?
5. Is this a type?
6. Is this a utility?

Place the file according to its responsibility.

Do not place files randomly.

---

# Final Rule

A clean structure is more important than fast shortcuts.

The project should remain understandable for:

- The founder
- Future developers
- AI assistants
- Contributors

Every file should be easy to find and easy to explain.