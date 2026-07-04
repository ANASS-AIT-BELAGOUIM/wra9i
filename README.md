# Wra9i

Wra9i is an Expo and React Native mobile application for managing vehicles,
documents, maintenance, expenses, notifications, and reminders. The interface is
written in French and uses a shared design system.

The current MVP is local-first and intended for one person on one phone. It does
not require an account or authentication. The repository contains the onboarding
flow, notification-permission introduction, typed navigation, bottom tabs,
reusable UI components, design tokens, and placeholder feature screens.

## Technology

- Expo SDK 54
- React Native 0.81
- React 19.1
- TypeScript in strict mode
- React Navigation with native stack and bottom tabs
- Expo Notifications and Expo Image Picker for system permissions
- npm and `package-lock.json`

## Prerequisites

- Node.js 22.13 or newer
- npm 11 or newer
- Expo Go on a physical device, or an Android/iOS simulator
- macOS and Xcode are required for a local iOS simulator

No environment variables or external services are required at this stage.

## Installation

```bash
npm install
npm start
```

From the Expo terminal, scan the QR code with Expo Go or choose a target.
Targets can also be started directly:

```bash
npm run android
npm run ios
npm run web
```

## Validation

Run both checks before committing:

```bash
npm run typecheck
npm run doctor
```

`typecheck` validates all TypeScript without emitting files. `doctor` checks the
Expo configuration and native dependency compatibility.

## Project structure

```text
App.tsx                    Root providers and status bar
app.json                   Expo application configuration
index.ts                   Expo entry point
src/
  assets/                  Images, fonts, and static files
  components/              Shared UI components
  navigation/
    AppNavigator.tsx       Root native-stack navigator
    BottomTabs.tsx         Main application tabs
  screens/
    auth/                  Active splash/onboarding and dormant future auth UI
    dashboard/             Home and search
    vehicles/              Vehicle management
    documents/             Document management
    maintenance/           Maintenance tracking
    expenses/              Expense tracking
    notifications/         Permission introduction and notification list
    permissions/           Camera and gallery permission introduction
    profile/               Profile and settings
  theme/                   Colors, spacing, typography, and shadows
  types/                   Shared TypeScript types and navigation routes
  utils/                   Framework-independent helper functions
```

The `@/` alias resolves to `src/`. Prefer:

```ts
import { AppButton } from '@/components';
import { colors, spacing } from '@/theme';
```

instead of long relative imports.

## Navigation

`AppNavigator.tsx` owns the root stack. It contains the local-first entry flow,
`MainTabs`, and feature screens that open above the tabs.

`BottomTabs.tsx` contains five primary areas:

- Accueil
- Véhicules
- Documents
- Entretien
- Profil

All route parameters are defined in `src/types/navigation.ts`. Add or change a
route there first, then register it in the relevant navigator. Do not navigate
with untyped string casts.

The active MVP flow is:

```text
Splash → Onboarding 1 → Onboarding 2 → Onboarding 3
       → Notification permission → Camera/gallery permission → Dashboard
```

The splash screen advances automatically. Every onboarding screen can skip to
the notification step. Both actions on the notification screen open the
camera/gallery step. Both actions on the camera/gallery screen currently open
the Dashboard tab.

`LoginScreen.tsx` and `RegisterScreen.tsx` remain in the repository for future
cloud sync and the web version, but they are not imported or registered by
`AppNavigator`. Their reserved routes are isolated in
`FutureAuthStackParamList`; they are not part of the active
`RootStackParamList`.

## Implemented local-first entry UI

The entry UI is mobile-first and uses only shared components and theme tokens.

- Splash screen with the Wra9i illustration, fade-in animation, loading
  indicator, and timed transition
- Three onboarding screens with illustration placeholders, French copy, step
  indicators, Skip, Next, and Get Started actions
- Notification-permission introduction with reminder benefits and
  `"Activer les notifications"` / `"Plus tard"` actions
- Camera/gallery-permission introduction with document actions and
  `"Autoriser l’accès"` / `"Plus tard"` actions
- Scrollable layouts for small screens
- Accessible labels and local interaction states

The primary permission actions now request operating-system access. Notification
permission creates the Android reminder channel before opening the system
prompt. Media permission requests camera access followed by gallery access. If
the operating system no longer permits another prompt, Wra9i offers a direct
link to the application settings. The `"Plus tard"` actions continue without
requesting access.

The dormant Login and Register screens remain fully styled, but no active MVP
route can reach them.

## Design system

Never hardcode product colors, spacing, corner radii, shadows, or font sizes in
screens. Import tokens from `@/theme`.

### Colors

Core brand colors:

- Primary blue: `#1677FF`
- Secondary green: `#25B26B`
- Dark text: `#0D2B45`
- Subtle background: `#F6F8FB`
- Surface and app background: `#FFFFFF`

Semantic variants such as `primarySoft`, `success`, `warning`, `danger`,
`border`, and muted text colors are available in `src/theme/colors.ts`.

### Spacing and shape

Use the `spacing`, `radii`, and `componentSizes` tokens from
`src/theme/spacing.ts`. The standard screen spacing is `spacing.lg`; standard
card and input corners use `radii.md` or `radii.lg`.

### Typography

Use `typography.sizes`, `typography.weights`, `typography.lineHeights`, and
`typography.letterSpacing`. Avoid numeric font values inside screens.

### Shadows

Use `shadows.soft`, `shadows.card`, or `shadows.floating`. Shadows contain both
iOS/web shadow properties and Android elevation.

## Reusable components

All shared components are exported from `@/components`.

### `AppButton`

Supports `primary`, `secondary`, `outline`, `ghost`, and `danger` variants;
three sizes; loading and disabled states; optional left/right icons; and
full-width or content-width layout.

```tsx
<AppButton
  loading={saving}
  onPress={handleSave}
  title="Enregistrer"
  variant="primary"
/>
```

### `AppInput`

Supports a label, required marker, helper or error text, disabled and multiline
states, accessories, and forwarded refs.

```tsx
<AppInput
  error={errors.immatriculation}
  label="Immatriculation"
  onChangeText={setRegistration}
  placeholder="12345-A-6"
  required
  value={registration}
/>
```

### `AppCard`

Supports `elevated`, `outlined`, and `flat` variants, configurable padding, and
an optional `onPress` that turns it into an accessible pressable card.

```tsx
<AppCard padding="medium" variant="elevated">
  {/* Card content */}
</AppCard>
```

### `AppHeader`

Use for screen content headers. It supports an eyebrow, title, subtitle, back
action, and a custom right-side action.

```tsx
<AppHeader
  eyebrow="Véhicules"
  subtitle="Gérez les informations de votre véhicule."
  title="Ajouter un véhicule"
/>
```

### `StatCard`

Displays a label, value, optional icon, helper text, and trend. Accent options
are `primary`, `secondary`, `warning`, and `danger`.

```tsx
<StatCard
  accent="secondary"
  helperText="Ce mois"
  label="Dépenses"
  trend="-12 %"
  value="1 250 DH"
/>
```

### `EmptyState`

Displays an icon, title, description, and optional action. Set `contained` to
`false` when the parent already provides a card or surface.

```tsx
<EmptyState
  actionLabel="Ajouter un véhicule"
  description="Ajoutez votre premier véhicule pour commencer."
  onAction={handleAddVehicle}
  title="Aucun véhicule"
/>
```

### `PlaceholderScreen`

This is temporary scaffolding for non-authentication screens only. Replace it
when implementing each feature screen; do not build product features into it.

## Implementing a screen

1. Confirm the route and its parameters in `src/types/navigation.ts`.
2. Replace the matching placeholder without changing its exported component
   name.
3. Compose the screen from shared components and theme tokens.
4. Keep visible copy in French.
5. Place reusable business-independent UI in `src/components/`.
6. Place pure shared helpers in `src/utils/`.
7. Run `npm run typecheck` and `npm run doctor`.

Use `SafeAreaView` from `react-native-safe-area-context` for screens that do not
receive a navigator header. Prefer `ScrollView` with
`keyboardShouldPersistTaps="handled"` for forms.

## Code conventions

- Use named exports for screens and shared components.
- Keep component props explicitly typed.
- Preserve strict TypeScript; do not introduce `any` to bypass route or data
  typing.
- Keep files focused on one component or concern.
- Use semantic token names rather than raw color values.
- Add accessibility labels to icon-only actions.
- Keep data and API logic out of presentational components.
- Do not commit `.expo/`, generated native folders, build output, secrets, or
  local environment files.

## Current implementation boundary

The project does not yet include:

- Local persistence
- Local notification scheduling
- Camera scanning and gallery document import
- Vehicle, document, maintenance, or expense data models
- Cloud sync, backend APIs, or active authentication
- Automated tests
- Production app-store icons or custom fonts

The next recommended implementation step is the Dashboard UI with local mock
data, followed by shared application data models and on-device persistence.
Local reminder scheduling should follow once the maintenance and
document-expiry models are defined. Authentication can be reintroduced later
for cloud sync and the web application.
