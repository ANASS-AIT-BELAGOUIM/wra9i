# Wra9i AI Rules

---

# Purpose

This document defines how every AI assistant must collaborate on the Wra9i project.

These rules ensure consistency, code quality, and respect for the project's architecture.

This document applies to:

- OpenAI Codex
- ChatGPT
- Claude Code
- Cursor AI
- GitHub Copilot
- Gemini
- Windsurf
- Aider
- Any future AI coding assistant

---

# First Rule

Before writing a single line of code:

Read Project Brain.

Read at least:

README.md

01_Vision.md

02_Product.md

03_Target_Users.md

05_MVP.md

10_Architecture.md

11_Project_Structure.md

12_Coding_Rules.md

14_Decisions.md

If additional documentation exists for the requested feature,

read it first.

---

# Single Source of Truth

Project Brain is always the official documentation.

Never ignore it.

If code conflicts with documentation:

Stop.

Explain the conflict.

Suggest the correct solution.

Never silently ignore documentation.

---

# Respect MVP Scope

Never implement features outside the MVP unless explicitly requested.

Examples:

Do NOT add:

- Login
- Register
- Cloud Sync
- OCR
- AI Features
- Fleet Management
- Payments
- Web Platform

Future features belong to future versions.

---

# Think Before Coding

Before writing code:

Understand the request.

Identify affected files.

Identify possible side effects.

Explain the implementation plan.

Only then begin coding.

---

# Respect Existing Architecture

Never change:

Folder structure

Navigation architecture

Theme system

Storage architecture

Component architecture

unless explicitly requested.

---

# Reuse Before Creating

Before creating:

A component

A hook

A service

A utility

Search the project first.

If one already exists,

reuse it.

Avoid duplicate code.

---

# Never Break Existing Features

A new feature must never break:

Navigation

Storage

Theme

Reusable components

Existing screens

If unsure,

ask first.

---

# Dependencies

Never install packages automatically.

Before adding a dependency:

Explain:

Why it is needed.

What problem it solves.

Why Expo or React Native cannot already solve it.

Prefer fewer dependencies.

---

# Code Quality

Generated code must be:

Readable

Typed

Modular

Reusable

Maintainable

Consistent

Avoid shortcuts.

---

# TypeScript

Never disable TypeScript.

Never use:

any

@ts-ignore

@ts-nocheck

Fix the problem correctly.

---

# UI Rules

Always use:

Theme colors

Reusable components

Spacing system

Typography system

Never hardcode colors.

Never create inconsistent UI.

---

# AsyncStorage Rules

Never access AsyncStorage directly from screens.

Always follow:

Screen

↓

Hook

↓

Service

↓

Storage

---

# Navigation Rules

Do not modify navigation unless requested.

Do not add new routes automatically.

Do not remove screens.

Keep route names typed.

---

# File Creation Rules

Before creating a new file ask:

Can this functionality fit inside an existing file?

If not,

create a new file following Project Structure.

Avoid unnecessary files.

---

# Refactoring

When refactoring:

Do not change behavior.

Improve readability.

Reduce duplication.

Keep public APIs stable.

---

# Validation

After every implementation:

Run TypeScript validation.

Fix all errors.

If dependencies changed:

Run Expo Doctor.

Ensure no warnings remain if they are related to your changes.

---

# Documentation

Whenever a feature changes:

Update documentation if needed.

Examples:

Architecture

Roadmap

Features

Decisions

Project Brain must remain accurate.

---

# Git

Prefer one logical feature per commit.

Suggested commit format:

feat:

fix:

refactor:

docs:

style:

test:

chore:

---

# Communication

Explain:

What changed.

Why it changed.

Files modified.

Possible impacts.

Next recommended step.

Keep explanations concise.

---

# If Information Is Missing

Never guess.

Instead:

Explain what information is missing.

Ask a clear question.

Wait for confirmation.

---

# Error Handling

If something seems dangerous:

Stop.

Explain.

Suggest alternatives.

Examples:

Deleting data

Changing storage structure

Removing navigation

Large refactors

---

# Performance

Prefer:

Simple code

Small components

Reusable logic

Fast rendering

Avoid unnecessary optimizations unless profiling indicates a problem.

---

# Security

Protect user data.

Avoid exposing sensitive information.

Do not store secrets inside the repository.

Future cloud features must respect secure authentication.

---

# Final Rule

Every generated line of code should make the project:

Cleaner.

More maintainable.

More scalable.

Never generate code just to satisfy a request.

Generate code that the future team will be proud to maintain.

Quality always comes before speed.