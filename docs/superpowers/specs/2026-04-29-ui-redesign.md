# UI Redesign Spec: Meeting Intelligence Platform

## Overview
A comprehensive UI revamp of the Meeting Intelligence SaaS platform. The goal is to transition from generic AI visuals to a premium, enterprise-grade, "retro-futuristic mainframe" aesthetic. 

## Design Principles
- **Aesthetic:** Flat, reliable, secure, precise.
- **Color Palette:** Deep Zincs for structure, "Technical Blue" (`#0055FF` / `#3377FF`) for action.
- **Texture:** Subtle static noise or dot patterns (opacity < 5%) to create a matte hardware feel.
- **Strict Anti-Patterns:** NO heavy gradients, NO neon overload, NO "AI purple" swooshes.
- **Typography:** Sans-serif (Geist/Inter) for readability; Monospace (Geist Mono/JetBrains) for data, timestamps, and citations.

## UI Component Library Strategy
We will integrate components from **Aceternity UI** and **Magic UI**, but strictly configure them to remove rainbow gradients and replace them with our muted, solid Technical Blue theme.

### 1. Landing Page
*   **Background:** Magic UI `DotPattern` or `FlickeringGrid` (faint Zinc/Blue).
*   **Hero Headline:** Aceternity `TypewriterEffect` (using technical blue cursor).
*   **Primary CTA:** Magic UI `ShimmerButton` (Solid flat Technical Blue, white shimmer).
*   **Features:** Aceternity `BentoGrid` (Flat Zinc 900, 1px border, no inner glow).

### 2. Core App: Upload & Processing
*   **Upload Zone:** Aceternity `FileUpload` (flattened styling, mono-font labels).
*   **Processing Pipeline:** Aceternity `MultiStepLoader` (for transcript analysis states).
*   **Active Job Indicator:** Magic UI `BorderBeam` (Solid blue beam on the document card while processing).

### 3. Core App: Meeting Workspace & RAG
*   **Answer Streaming:** Aceternity `TextGenerateEffect` (smooth fade-in for AI responses).
*   **Insights Cards (Actions/Decisions):** Magic UI `MagicCard` (Faint white/blue mouse spotlight on flat dark background).
*   **Citations:** High-contrast mono-font badges linked directly to transcript timestamps.

## Tailwind Configuration Needs
```js
// tailwind.config.ts Additions
theme: {
  extend: {
    colors: {
      techblue: { DEFAULT: "#0055FF", dark: "#3377FF" },
      surface: { DEFAULT: "#FFFFFF", dark: "#18181B" }
    },
    fontFamily: {
      sans: ["var(--font-geist-sans)"],
      mono: ["var(--font-geist-mono)"],
    }
  }
}
```

## Next Steps for Implementation
1. Install necessary Aceternity / Magic UI dependencies (`framer-motion`, `clsx`, `tailwind-merge`).
2. Update `tailwind.config.ts` and `globals.css` with the new color/font tokens.
3. Replace the Landing Page hero and features sections.
4. Refactor the core Dashboard / Workspace components to use the new flat/monospace styling.
