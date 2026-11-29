# Good First Issues

Welcome! Below are self-contained starter tasks suitable for first-time contributors. Before starting, check [CONTRIBUTING.md](../CONTRIBUTING.md) and comment on an issue to claim it.

## 1. Add Portfolio JSON Export & Import Button
- **Scope**: `src/App.tsx`, `src/components/Header.tsx`
- **Task**: Add an "Export Workspace JSON" and "Import Workspace JSON" option to let users back up and restore `luna_projects` and `luna_snapshots` safely with basic shape validation.
- **Difficulty**: Easy

## 2. Add Unit Tests for `src/utils/velocity.ts`
- **Scope**: `src/utils/velocity.ts`, `tests/`
- **Task**: Write Vitest unit tests covering weekly milestone aggregation buckets, empty snapshot arrays, and edge dates around month boundaries.
- **Difficulty**: Easy

## 3. Add Keyboard Shortcut (`Cmd/Ctrl + K`) to Focus Luna Dock
- **Scope**: `src/components/LunaDock.tsx`
- **Task**: Bind `Cmd+K` / `Ctrl+K` (ignoring when typing inside inputs/textareas) to focus the Luna Dock command bar and `Escape` to clear or blur it.
- **Difficulty**: Easy

## 4. Improve Empty-State Search Results Feedback
- **Scope**: `src/App.tsx`, `src/components/ProjectCard.tsx`
- **Task**: Add a "Reset Filters" button when search queries or status/category filters match zero projects so users can recover in one click.
- **Difficulty**: Easy

## 5. Add Client Comment Character Counter in Client Portal
- **Scope**: `src/components/ClientProgressView.tsx`
- **Task**: Display remaining characters (`1500` max, matching server validation in `server.ts`) and disable submission when empty or over limit.
- **Difficulty**: Easy

## 6. Support Euro (`€`) and Pound (`£`) in Heuristic New Project Detection
- **Scope**: `src/utils/heuristics.ts`, `tests/heuristics.test.ts`
- **Task**: Extend `generateHeuristicNewProject` to detect `€` / `EUR` and `£` / `GBP` symbols from natural-language prompts and add unit tests.
- **Difficulty**: Easy

## 7. Add Dark Mode Contrast Audit & Focus Ring Polish
- **Scope**: `src/components/`
- **Task**: Audit modal close buttons and form inputs in dark mode to ensure consistent `focus-visible` outlines and WCAG AA contrast.
- **Difficulty**: Medium
