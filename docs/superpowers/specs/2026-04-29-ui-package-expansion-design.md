# UI Package Expansion Design Spec

**Date:** 2026-04-29
**Status:** Approved
**Topic:** Consolidating and expanding the `@repo/ui` package with foundational and enhanced components.

## Goal
To create a comprehensive, reusable UI library in `packages/ui` that serves the entire monorepo, starting with the `apps/web` project. This includes standard primitives (Shadcn-style) and specialized visual components (Aceternity-style).

## Architecture
The `@repo/ui` package will remain a flat structure under `src/components/ui` for simplicity and compatibility with standard Shadcn patterns. Components will be exported from `src/index.ts`.

## Components to be Added/Moved

### Foundational Primitives (New)
- `Label`: Accessible form label.
- `Checkbox`: Boolean input.
- `Popover`: Floating content container.
- `Select`: Dropdown selection.
- `Switch`: Toggle switch.
- `Textarea`: Multi-line text input.
- `Tooltip`: Hover-based information.
- `ScrollArea`: Custom scrollable container.

### Enhanced Components (Moved from `apps/web`)
- `Spotlight`: Visual mouse-follow hero effect.
- `FlipWords`: Animated cycling text.
- `BentoGrid`: Modular grid layout components.
- `HoverBorderGradient`: Interactive border animation.
- `TextGenerateEffect`: Sequential text appearance.
- `InfiniteMovingCards`: Automated horizontal scrolling list.
- `FileUpload`: Drag-and-drop file interface.
- `BackgroundBeams`: Animated background lines.
- `Lamp`: Top-down spotlight effect.
- `TypewriterEffect`: Character-by-character text animation.

## Infrastructure Changes
- **Dependencies**: Add `framer-motion` to `packages/ui` to support Aceternity components.
- **Exports**: Ensure all components are exported from the main entry point.
- **Web App**: Refactor `apps/web` to use `@repo/ui` for these components and remove local duplicates.

## Testing Strategy
- Verify each component renders without errors in the `apps/web` environment.
- Ensure proper type checking across the monorepo.
- Basic smoke tests for new primitives in `packages/ui` (if test suite is available).

## Success Criteria
- All components listed above are present in `packages/ui`.
- `apps/web` builds and runs correctly using shared components.
- No redundant UI components exist in `apps/web/src/components/ui`.
