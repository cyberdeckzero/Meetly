# UI Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement the "Retro-Futuristic Mainframe" UI redesign using Aceternity UI, Magic UI, and a flattened, Technical Blue color palette.

**Architecture:** We will first update the core Tailwind configuration and global styles to establish the new design tokens (colors, fonts, textures). Then, we will install required dependencies for Aceternity and Magic UI. Next, we will implement the base UI components (Button, Input, Layouts). Finally, we will refactor the Landing Page and Core App views to use the new components, stripping out any default gradients or neon effects from the imported libraries.

**Tech Stack:** Next.js (App Router), Tailwind CSS, Framer Motion, Aceternity UI, Magic UI.

---

### Task 1: Update Tailwind Configuration & Global Styles

**Files:**
- Modify: `apps/web/tailwind.config.ts`
- Modify: `apps/web/app/globals.css`

- [ ] **Step 1: Update `tailwind.config.ts` with new design tokens**

Update the configuration to include the `techblue` palette, `surface` colors, and the new font variables. Ensure animations for Magic UI/Aceternity are supported (e.g., `shimmer`, `border-beam`).

```typescript
// Add inside theme.extend
colors: {
  background: "var(--background)",
  surface: "var(--surface)",
  primary: {
    DEFAULT: "var(--primary)",
    hover: "var(--primary-hover)",
  },
  muted: "var(--muted)",
  border: "var(--border)",
  techblue: {
    DEFAULT: "#0055FF",
    dark: "#3377FF",
  },
},
fontFamily: {
  sans: ["var(--font-geist-sans)", "system-ui", "sans-serif"],
  mono: ["var(--font-geist-mono)", "monospace"],
},
boxShadow: {
  'flat': '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
  'floating': '0 4px 24px -4px rgba(0, 0, 0, 0.1)',
},
```

- [ ] **Step 2: Update `globals.css` with CSS variables and texture overlay**

Set the base colors for light and dark modes, removing heavy gradients. Add a global `.texture-overlay` class for the noise effect.

```css
@layer base {
  :root {
    --background: #F4F4F5;
    --surface: #FFFFFF;
    --primary: #0055FF;
    --primary-hover: #0044CC;
    --muted: #71717A;
    --border: #E4E4E7;
  }

  .dark {
    --background: #09090B;
    --surface: #18181B;
    --primary: #3377FF;
    --primary-hover: #1A66FF;
    --muted: #A1A1AA;
    --border: #27272A;
  }
}

body {
  background-color: var(--background);
  color: #09090B;
}

.dark body {
  color: #FAFAFA;
}

.texture-overlay {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 50;
  opacity: 0.03;
  background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E");
}
```

- [ ] **Step 3: Add texture overlay to Root Layout**

Modify `apps/web/app/layout.tsx` to include `<div className="texture-overlay" />` inside the `<body>` tag, before the main children content.

- [ ] **Step 4: Commit changes**

```bash
git add apps/web/tailwind.config.ts apps/web/app/globals.css apps/web/app/layout.tsx
git commit -m "style: update tailwind config and global CSS with new design tokens and texture overlay"
```

---

### Task 2: Install UI Dependencies & Utils

**Files:**
- Modify: `apps/web/package.json`
- Create: `apps/web/src/lib/utils.ts` (if it doesn't exist)

- [ ] **Step 1: Install dependencies**

Run the following command in `apps/web`:
```bash
cd apps/web && pnpm add framer-motion clsx tailwind-merge
```

- [ ] **Step 2: Create utility function `cn`**

Create or update `apps/web/src/lib/utils.ts` to include the standard `cn` utility used by Aceternity/Magic UI.

```typescript
import { ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```

- [ ] **Step 3: Commit changes**

```bash
git add apps/web/package.json apps/web/pnpm-lock.yaml apps/web/src/lib/utils.ts
git commit -m "build: install ui dependencies and add cn utility"
```

---

### Task 3: Implement Core UI Components (Buttons & Layout)

**Files:**
- Create: `apps/web/src/components/ui/button.tsx` (or update existing)

- [ ] **Step 1: Create/Update the standard Button component**

Update the primary button to use the new flat styling (solid color, no gradient, simple hover).

```tsx
import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground shadow hover:bg-primary/90",
        destructive:
          "bg-destructive text-destructive-foreground shadow-sm hover:bg-destructive/90",
        outline:
          "border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground",
        secondary:
          "bg-secondary text-secondary-foreground shadow-sm hover:bg-secondary/80",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-9 px-4 py-2",
        sm: "h-8 rounded-md px-3 text-xs",
        lg: "h-10 rounded-md px-8",
        icon: "h-9 w-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
```

- [ ] **Step 2: Commit changes**

```bash
git add apps/web/src/components/ui/button.tsx
git commit -m "feat: implement flat button component"
```

---

### Task 4: Integrate Magic UI Components (Landing Page)

**Files:**
- Create: `apps/web/src/components/magicui/dot-pattern.tsx`
- Create: `apps/web/src/components/magicui/shimmer-button.tsx`

- [ ] **Step 1: Add DotPattern component**

Create `dot-pattern.tsx` based on the Magic UI spec. We will use this for the landing page background.

```tsx
import { useId } from "react";
import { cn } from "@/lib/utils";

interface DotPatternProps {
  width?: any;
  height?: any;
  x?: any;
  y?: any;
  cx?: any;
  cy?: any;
  cr?: any;
  className?: string;
  [key: string]: any;
}
export function DotPattern({
  width = 16,
  height = 16,
  x = 0,
  y = 0,
  cx = 1,
  cy = 1,
  cr = 1,
  className,
  ...props
}: DotPatternProps) {
  const id = useId();

  return (
    <svg
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 h-full w-full fill-neutral-400/80",
        className,
      )}
      {...props}
    >
      <defs>
        <pattern
          id={id}
          width={width}
          height={height}
          patternUnits="userSpaceOnUse"
          patternContentUnits="userSpaceOnUse"
          x={x}
          y={y}
        >
          <circle id="pattern-circle" cx={cx} cy={cy} r={cr} />
        </pattern>
      </defs>
      <rect width="100%" height="100%" strokeWidth={0} fill={`url(#${id})`} />
    </svg>
  );
}
```

- [ ] **Step 2: Add ShimmerButton component**

Create `shimmer-button.tsx`. Ensure it defaults to our Technical Blue and removes any neon rainbow defaults if present in the original Magic UI source.

```tsx
import React, { CSSProperties } from "react";
import { cn } from "@/lib/utils";

export interface ShimmerButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  shimmerColor?: string;
  shimmerSize?: string;
  borderRadius?: string;
  shimmerDuration?: string;
  background?: string;
  className?: string;
  children?: React.ReactNode;
}

const ShimmerButton = React.forwardRef<HTMLButtonElement, ShimmerButtonProps>(
  (
    {
      shimmerColor = "#ffffff",
      shimmerSize = "0.05em",
      shimmerDuration = "3s",
      borderRadius = "100px",
      background = "var(--primary)", // Use our primary color
      className,
      children,
      ...props
    },
    ref,
  ) => {
    return (
      <button
        style={
          {
            "--spread": "90deg",
            "--shimmer-color": shimmerColor,
            "--radius": borderRadius,
            "--speed": shimmerDuration,
            "--cut": shimmerSize,
            "--bg": background,
          } as CSSProperties
        }
        className={cn(
          "group relative z-0 flex cursor-pointer items-center justify-center overflow-hidden whitespace-nowrap border border-white/10 px-6 py-3 text-white [background:var(--bg)] [border-radius:var(--radius)] dark:text-black",
          "transform-gpu transition-transform duration-300 ease-in-out active:translate-y-[1px]",
          className,
        )}
        ref={ref}
        {...props}
      >
        {/* spark container */}
        <div
          className={cn(
            "-z-30 blur-[2px]",
            "absolute inset-0 overflow-visible [container-type:size]",
          )}
        >
          {/* spark */}
          <div className="absolute inset-0 h-[100cqh] animate-slide [aspect-ratio:1] [border-radius:0] [mask:none]">
            {/* spark before */}
            <div className="animate-spin-around absolute inset-[-100%] w-auto rotate-0 [background:conic-gradient(from_calc(270deg-(var(--spread)*0.5)),transparent_0,var(--shimmer-color)_var(--spread),transparent_var(--spread))] [translate:0_0]" />
          </div>
        </div>
        {children}
      </button>
    );
  },
);

ShimmerButton.displayName = "ShimmerButton";

export default ShimmerButton;
```
*Note: You will need to add `slide` and `spin-around` animations to `tailwind.config.ts` for ShimmerButton to work fully, or replace it with a simpler flat button if you prefer.*

- [ ] **Step 3: Commit changes**

```bash
git add apps/web/src/components/magicui/
git commit -m "feat: add magic ui dot-pattern and shimmer-button components"
```

---

### Task 5: Refactor Landing Page (`page.tsx`)

**Files:**
- Modify: `apps/web/app/page.tsx`

- [ ] **Step 1: Replace Background & Hero CTA**

Remove `<BackgroundBeams />` and replace it with `<DotPattern className={cn("[mask-image:radial-gradient(400px_circle_at_center,white,transparent)]", "opacity-10")} />`.
Replace the "Get Started Free" standard link with `<ShimmerButton className="shadow-2xl">Get Started Free</ShimmerButton>`. Ensure typography uses the new Geist fonts (sans and mono).

- [ ] **Step 2: Simplify Features Section (Bento Grid Style)**

Modify the features cards in `page.tsx` to use a flatter design with subtle 1px borders, removing any heavy gradients or glowing hover states.

- [ ] **Step 3: Test Landing Page**

Run the dev server and visually inspect the landing page. It should look flat, crisp, and use the new blue/zinc palette.

- [ ] **Step 4: Commit changes**

```bash
git add apps/web/app/page.tsx
git commit -m "refactor: update landing page to use new flat design system and magic ui components"
```

---

### Task 6: Next Steps / Follow-up

This plan covers the foundation and the landing page. A subsequent plan should be created for:
1. Integrating Aceternity `TextGenerateEffect` for RAG answers.
2. Integrating Magic UI `MagicCard` for Insights.
3. Updating the Dashboard and Workspace layouts.
