# Wra9i Project Brain

## Purpose

This folder contains the complete documentation and long-term knowledge of the Wra9i project.

It is the single source of truth for:

- Product vision
- Business goals
- Technical architecture
- Design system
- User experience
- Development rules
- AI collaboration rules
- Product decisions
- Data models
- Feature specifications
- Future roadmap

Every developer or AI assistant working on Wra9i must read this folder before making changes.

---

# About Wra9i

Wra9i is a mobile application designed for the Moroccan market.

Its mission is to help users organize and manage everything related to their vehicles from one place.

Current core features:

- Vehicles
- Documents
- Maintenance
- Expenses
- Notifications

The long-term vision is to become the reference platform for vehicle management in Morocco.

---

# Current Product Stage

Current Stage

MVP (Minimum Viable Product)

The goal is validation, not feature completeness.

Current MVP Principles

- Local First
- Offline First
- No Authentication
- One Device Only
- Fast
- Simple
- Reliable

---

# Technology

## Mobile

- React Native
- Expo
- TypeScript

## Navigation

- React Navigation

## Storage

Current

- AsyncStorage

Future

- SQLite
- Cloud Sync

---

# Development Philosophy

Every feature must solve a real user problem.

Avoid unnecessary complexity.

Keep the application intuitive.

Performance is more important than animations.

Consistency is more important than creativity.

Offline support is a core principle.

---

# AI Instructions

Every AI assistant must:

1. Read Project Brain before writing code.
2. Respect all project decisions.
3. Respect the existing architecture.
4. Never implement features outside the MVP unless explicitly requested.
5. Never change the architecture without approval.
6. Update documentation whenever a feature changes.
7. Reuse existing components whenever possible.

---

# Documentation Structure

## Product

01_Vision.md

Project vision.

02_Product.md

Complete product description.

03_Target_Users.md

Target audiences.

04_User_Research.md

User interviews and feedback.

05_MVP.md

Current MVP scope.

06_Roadmap.md

Future roadmap.

---

## Features

07_Features.md

Feature index.

features/

01_Dashboard.md

Dashboard specification.

02_Vehicles.md

Vehicle management.

03_Documents.md

Document management.

04_Maintenance.md

Maintenance management.

05_Expenses.md

Expense management.

06_Notifications.md

Notification system.

07_Profile.md

Profile.

08_Settings.md

Application settings.

09_Search.md

Search feature.

10_Permissions.md

Device permissions.

11_Storage.md

Storage strategy.

12_Error_Handling.md

Application error handling.

---

## Technical

08_UI_UX.md

User experience guidelines.

09_Design_System.md

Design system.

10_Architecture.md

Technical architecture.

11_Project_Structure.md

Folder organization.

12_Coding_Rules.md

Development rules.

13_AI_Rules.md

AI collaboration rules.

14_Decisions.md

Important project decisions.

15_Testing.md

Testing process.

16_Bugs.md

Bug tracking.

21_Data_Model.md

Official application data models.

---

## Business

17_Business_Model.md

Business strategy.

18_Marketing.md

Marketing strategy.

19_Branding.md

Brand identity.

20_Launch.md

Launch guide.

---

# Reading Order

When starting a new development session:

1. README.md
2. 01_Vision.md
3. 05_MVP.md
4. 10_Architecture.md
5. 11_Project_Structure.md
6. 12_Coding_Rules.md
7. 13_AI_Rules.md
8. 14_Decisions.md
9. 21_Data_Model.md
10. The relevant feature document inside /features

---

# Rule

Project Brain is always the official reference.

If code and documentation conflict:

1. Identify the cause.
2. Update either the code or the documentation.
3. Never leave them inconsistent.

Project Brain must always reflect the current state of Wra9i.