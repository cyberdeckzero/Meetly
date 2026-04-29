# UI Package Expansion Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Consolidate and expand the `@repo/ui` package with foundational Shadcn-style components and Aceternity UI components.

**Architecture:** Add missing Radix UI primitives, migrate visual components from the web app to the shared package, and update the web app to use the unified library.

**Tech Stack:** React 19, Radix UI, Framer Motion, Tailwind CSS, TypeScript.

---

### Task 1: Dependencies and Infrastructure

**Files:**
- Modify: `packages/ui/package.json`

- [ ] **Step 1: Add new dependencies to packages/ui**

Add the following to `dependencies`:
- `@radix-ui/react-label`
- `@radix-ui/react-checkbox`
- `@radix-ui/react-popover`
- `@radix-ui/react-select`
- `@radix-ui/react-switch`
- `@radix-ui/react-tooltip`
- `@radix-ui/react-scroll-area`
- `framer-motion`

- [ ] **Step 2: Run pnpm install**

Run: `pnpm install`
Expected: Dependencies installed correctly.

- [ ] **Step 3: Commit**

```bash
git add packages/ui/package.json
git commit -m "chore(ui): add dependencies for new components"
```

### Task 2: Add Foundational Primitives (Part 1)

**Files:**
- Create: `packages/ui/src/components/ui/label.tsx`
- Create: `packages/ui/src/components/ui/checkbox.tsx`
- Create: `packages/ui/src/components/ui/textarea.tsx`
- Create: `packages/ui/src/components/ui/switch.tsx`

- [ ] **Step 1: Implement Label**

```tsx
"use client"

import * as React from "react"
import * as LabelPrimitive from "@radix-ui/react-label"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "../../lib/utils.js"

const labelVariants = cva(
  "text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
)

const Label = React.forwardRef<
  React.ElementRef<typeof LabelPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof LabelPrimitive.Root> &
    VariantProps<typeof labelVariants>
>(({ className, ...props }, ref) => (
  <LabelPrimitive.Root
    ref={ref}
    className={cn(labelVariants(), className)}
    {...props}
  />
))
Label.displayName = LabelPrimitive.Root.displayName

export { Label }
```

- [ ] **Step 2: Implement Checkbox**

```tsx
"use client"

import * as React from "react"
import * as CheckboxPrimitive from "@radix-ui/react-checkbox"
import { Check } from "lucide-react"
import { cn } from "../../lib/utils.js"

const Checkbox = React.forwardRef<
  React.ElementRef<typeof CheckboxPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof CheckboxPrimitive.Root>
>(({ className, ...props }, ref) => (
  <CheckboxPrimitive.Root
    ref={ref}
    className={cn(
      "peer h-4 w-4 shrink-0 rounded-sm border border-primary ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground",
      className
    )}
    {...props}
  >
    <CheckboxPrimitive.Indicator
      className={cn("flex items-center justify-center text-current")}
    >
      <Check className="h-4 w-4" />
    </CheckboxPrimitive.Indicator>
  </CheckboxPrimitive.Root>
))
Checkbox.displayName = CheckboxPrimitive.Root.displayName

export { Checkbox }
```

- [ ] **Step 3: Implement Textarea**

```tsx
import * as React from "react"
import { cn } from "../../lib/utils.js"

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, ...props }, ref) => {
    return (
      <textarea
        className={cn(
          "flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
          className
        )}
        ref={ref}
        {...props}
      />
    )
  }
)
Textarea.displayName = "Textarea"

export { Textarea }
```

- [ ] **Step 4: Implement Switch**

```tsx
"use client"

import * as React from "react"
import * as SwitchPrimitive from "@radix-ui/react-switch"
import { cn } from "../../lib/utils.js"

const Switch = React.forwardRef<
  React.ElementRef<typeof SwitchPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof SwitchPrimitive.Root>
>(({ className, ...props }, ref) => (
  <SwitchPrimitive.Root
    className={cn(
      "peer inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-primary data-[state=unchecked]:bg-input",
      className
    )}
    {...props}
    ref={ref}
  >
    <SwitchPrimitive.Thumb
      className={cn(
        "pointer-events-none block h-5 w-5 rounded-full bg-background shadow-lg ring-0 transition-transform data-[state=checked]:translate-x-5 data-[state=unchecked]:translate-x-0"
      )}
    />
  </SwitchPrimitive.Root>
))
Switch.displayName = SwitchPrimitive.Root.displayName

export { Switch }
```

- [ ] **Step 5: Commit**

```bash
git add packages/ui/src/components/ui/
git commit -m "feat(ui): add Label, Checkbox, Textarea, and Switch"
```

### Task 3: Add Foundational Primitives (Part 2)

**Files:**
- Create: `packages/ui/src/components/ui/popover.tsx`
- Create: `packages/ui/src/components/ui/select.tsx`
- Create: `packages/ui/src/components/ui/tooltip.tsx`
- Create: `packages/ui/src/components/ui/scroll-area.tsx`

- [ ] **Step 1: Implement Popover**

```tsx
"use client"

import * as React from "react"
import * as PopoverPrimitive from "@radix-ui/react-popover"
import { cn } from "../../lib/utils.js"

const Popover = PopoverPrimitive.Root
const PopoverTrigger = PopoverPrimitive.Trigger

const PopoverContent = React.forwardRef<
  React.ElementRef<typeof PopoverPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof PopoverPrimitive.Content>
>(({ className, align = "center", sideOffset = 4, ...props }, ref) => (
  <PopoverPrimitive.Portal>
    <PopoverPrimitive.Content
      ref={ref}
      align={align}
      sideOffset={sideOffset}
      className={cn(
        "z-50 w-72 rounded-md border bg-popover p-4 text-popover-foreground shadow-md outline-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2",
        className
      )}
      {...props}
    />
  </PopoverPrimitive.Portal>
))
PopoverContent.displayName = PopoverPrimitive.Content.displayName

export { Popover, PopoverTrigger, PopoverContent }
```

- [ ] **Step 2: Implement Select**

```tsx
"use client"

import * as React from "react"
import * as SelectPrimitive from "@radix-ui/react-select"
import { Check, ChevronDown, ChevronUp } from "lucide-react"
import { cn } from "../../lib/utils.js"

const Select = SelectPrimitive.Root
const SelectGroup = SelectPrimitive.Group
const SelectValue = SelectPrimitive.Value

const SelectTrigger = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Trigger>
>(({ className, children, ...props }, ref) => (
  <SelectPrimitive.Trigger
    ref={ref}
    className={cn(
      "flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 [&>span]:line-clamp-1",
      className
    )}
    {...props}
  >
    {children}
    <SelectPrimitive.Icon asChild>
      <ChevronDown className="h-4 w-4 opacity-50" />
    </SelectPrimitive.Icon>
  </SelectPrimitive.Trigger>
))
SelectTrigger.displayName = SelectPrimitive.Trigger.displayName

const SelectContent = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Content>
>(({ className, children, position = "popper", ...props }, ref) => (
  <SelectPrimitive.Portal>
    <SelectPrimitive.Content
      ref={ref}
      className={cn(
        "relative z-50 max-h-96 min-w-[8rem] overflow-hidden rounded-md border bg-popover text-popover-foreground shadow-md data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2",
        position === "popper" &&
          "data-[side=bottom]:translate-y-1 data-[side=left]:-translate-x-1 data-[side=right]:translate-x-1 data-[side=top]:-translate-y-1",
        className
      )}
      position={position}
      {...props}
    >
      <SelectPrimitive.Viewport
        className={cn(
          "p-1",
          position === "popper" &&
            "h-[var(--radix-select-content-available-height)] w-full min-w-[var(--radix-select-trigger-width)]"
        )}
      >
        {children}
      </SelectPrimitive.Viewport>
    </SelectPrimitive.Content>
  </SelectPrimitive.Portal>
))
SelectContent.displayName = SelectPrimitive.Content.displayName

const SelectItem = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Item>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Item>
>(({ className, children, ...props }, ref) => (
  <SelectPrimitive.Item
    ref={ref}
    className={cn(
      "relative flex w-full cursor-default select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm outline-none focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
      className
    )}
    {...props}
  >
    <span className="absolute left-2 flex h-3.5 w-3.5 items-center justify-center">
      <SelectPrimitive.ItemIndicator>
        <Check className="h-4 w-4" />
      </SelectPrimitive.ItemIndicator>
    </span>
    <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
  </SelectPrimitive.Item>
))
SelectItem.displayName = SelectPrimitive.Item.displayName

export {
  Select,
  SelectGroup,
  SelectValue,
  SelectTrigger,
  SelectContent,
  SelectItem,
}
```

- [ ] **Step 3: Implement Tooltip**

```tsx
"use client"

import * as React from "react"
import * as TooltipPrimitive from "@radix-ui/react-tooltip"
import { cn } from "../../lib/utils.js"

const TooltipProvider = TooltipPrimitive.Provider
const Tooltip = TooltipPrimitive.Root
const TooltipTrigger = TooltipPrimitive.Trigger

const TooltipContent = React.forwardRef<
  React.ElementRef<typeof TooltipPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof TooltipPrimitive.Content>
>(({ className, sideOffset = 4, ...props }, ref) => (
  <TooltipPrimitive.Content
    ref={ref}
    sideOffset={sideOffset}
    className={cn(
      "z-50 overflow-hidden rounded-md border bg-popover px-3 py-1.5 text-sm text-popover-foreground shadow-md animate-in fade-in-0 zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2",
      className
    )}
    {...props}
  />
))
TooltipContent.displayName = TooltipPrimitive.Content.displayName

export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider }
```

- [ ] **Step 4: Implement ScrollArea**

```tsx
"use client"

import * as React from "react"
import * as ScrollAreaPrimitive from "@radix-ui/react-scroll-area"
import { cn } from "../../lib/utils.js"

const ScrollArea = React.forwardRef<
  React.ElementRef<typeof ScrollAreaPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof ScrollAreaPrimitive.Root>
>(({ className, children, ...props }, ref) => (
  <ScrollAreaPrimitive.Root
    ref={ref}
    className={cn("relative overflow-hidden", className)}
    {...props}
  >
    <ScrollAreaPrimitive.Viewport className="h-full w-full rounded-[inherit]">
      {children}
    </ScrollAreaPrimitive.Viewport>
    <ScrollBar />
    <ScrollAreaPrimitive.Corner />
  </ScrollAreaPrimitive.Root>
))
ScrollArea.displayName = ScrollAreaPrimitive.Root.displayName

const ScrollBar = React.forwardRef<
  React.ElementRef<typeof ScrollAreaPrimitive.ScrollAreaScrollbar>,
  React.ComponentPropsWithoutRef<typeof ScrollAreaPrimitive.ScrollAreaScrollbar>
>(({ className, orientation = "vertical", ...props }, ref) => (
  <ScrollAreaPrimitive.ScrollAreaScrollbar
    ref={ref}
    orientation={orientation}
    className={cn(
      "flex touch-none select-none transition-colors",
      orientation === "vertical" &&
        "h-full w-2.5 border-l border-l-transparent p-[1px]",
      orientation === "horizontal" &&
        "h-2.5 flex-col border-t border-t-transparent p-[1px]",
      className
    )}
    {...props}
  >
    <ScrollAreaPrimitive.ScrollAreaThumb className="relative flex-1 rounded-full bg-border" />
  </ScrollAreaPrimitive.ScrollAreaScrollbar>
))
ScrollBar.displayName = ScrollAreaPrimitive.ScrollAreaScrollbar.displayName

export { ScrollArea, ScrollBar }
```

- [ ] **Step 5: Commit**

```bash
git add packages/ui/src/components/ui/
git commit -m "feat(ui): add Popover, Select, Tooltip, and ScrollArea"
```

### Task 4: Migrate Aceternity Components

**Files:**
- Create: `packages/ui/src/components/ui/spotlight.tsx`
- Create: `packages/ui/src/components/ui/flip-words.tsx`
- Create: `packages/ui/src/components/ui/bento-grid.tsx`
- Create: `packages/ui/src/components/ui/hover-border-gradient.tsx`
- Create: `packages/ui/src/components/ui/text-generate-effect.tsx`
- Create: `packages/ui/src/components/ui/infinite-moving-cards.tsx`
- Create: `packages/ui/src/components/ui/file-upload.tsx`
- Create: `packages/ui/src/components/ui/background-beams.tsx`
- Create: `packages/ui/src/components/ui/lamp.tsx`
- Create: `packages/ui/src/components/ui/typewriter-effect.tsx`

- [ ] **Step 1: Move components from apps/web to packages/ui**

Run: `cp apps/web/src/components/ui/* packages/ui/src/components/ui/`
Expected: Files copied.

- [ ] **Step 2: Update imports in moved components**

Ensure they import `cn` from `../../lib/utils.js` (if they were using `@repo/ui` it might be fine, but they were probably using relative imports in the app). Actually, `apps/web` was using `@repo/ui`.

Wait, let's check `apps/web/src/components/ui/spotlight.tsx` again.
```ts
import { cn } from "@repo/ui";
```
This is already correct for the shared package if it exports `cn`.

- [ ] **Step 3: Commit**

```bash
git add packages/ui/src/components/ui/
git commit -m "feat(ui): migrate Aceternity components to shared package"
```

### Task 5: Export all components and Update index.ts

**Files:**
- Modify: `packages/ui/src/index.ts`

- [ ] **Step 1: Export new components from index.ts**

```ts
// Utility exports
export { cn } from "./lib/utils.js";

// UI Components
export { Button, buttonVariants } from "./components/ui/button.js";
export { Card, CardHeader, CardFooter, CardTitle, CardDescription, CardContent } from "./components/ui/card.js";
export { Input } from "./components/ui/input.js";
export { Badge, badgeVariants } from "./components/ui/badge.js";
export { Separator } from "./components/ui/separator.js";
export { Skeleton } from "./components/ui/skeleton.js";
export { Progress } from "./components/ui/progress.js";
export { Tabs, TabsList, TabsContent, TabsTrigger } from "./components/ui/tabs.js";
export {
  Dialog,
  DialogPortal,
  DialogOverlay,
  DialogClose,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
} from "./components/ui/dialog.js";
export {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "./components/ui/table.js";
export {
  useFormField,
  Form,
  FormItem,
  FormLabel,
  FormControl,
  FormDescription,
  FormMessage,
  FormField,
} from "./components/ui/form.js";
export {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuGroup,
  DropdownMenuPortal,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuRadioGroup,
} from "./components/ui/dropdown-menu.js";

// NEW COMPONENTS
export { Label } from "./components/ui/label.js";
export { Checkbox } from "./components/ui/checkbox.js";
export { Textarea } from "./components/ui/textarea.js";
export { Switch } from "./components/ui/switch.js";
export { Popover, PopoverTrigger, PopoverContent } from "./components/ui/popover.js";
export {
  Select,
  SelectGroup,
  SelectValue,
  SelectTrigger,
  SelectContent,
  SelectItem,
} from "./components/ui/select.js";
export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from "./components/ui/tooltip.js";
export { ScrollArea, ScrollBar } from "./components/ui/scroll-area.js";

// ACETERNITY COMPONENTS
export { Spotlight } from "./components/ui/spotlight.js";
export { FlipWords } from "./components/ui/flip-words.js";
export { BentoGrid, BentoGridItem } from "./components/ui/bento-grid.js";
export { HoverBorderGradient } from "./components/ui/hover-border-gradient.js";
export { TextGenerateEffect } from "./components/ui/text-generate-effect.js";
export { InfiniteMovingCards } from "./components/ui/infinite-moving-cards.js";
export { FileUpload } from "./components/ui/file-upload.js";
export { BackgroundBeams } from "./components/ui/background-beams.js";
export { LampContainer } from "./components/ui/lamp.js";
export { TypewriterEffect, TypewriterEffectSmooth } from "./components/ui/typewriter-effect.js";
```

- [ ] **Step 2: Commit**

```bash
git add packages/ui/src/index.ts
git commit -m "feat(ui): export all new components"
```

### Task 6: Refactor Web App and Cleanup

**Files:**
- Modify: `apps/web/app/page.tsx`
- Delete: `apps/web/src/components/ui/`

- [ ] **Step 1: Update imports in page.tsx**

They should already be using `@repo/ui` but some might have been using local components if they were added recently.

- [ ] **Step 2: Remove local UI components from web app**

Run: `rm -rf apps/web/src/components/ui/`
Expected: Local UI directory removed.

- [ ] **Step 3: Run web app dev server to verify**

Run: `pnpm --filter web dev`
Expected: Web app runs correctly and uses components from `@repo/ui`.

- [ ] **Step 4: Commit**

```bash
git add .
git commit -m "refactor(web): use shared ui components and cleanup local duplicates"
```

### Task 7: Final Verification

- [ ] **Step 1: Build the whole project**

Run: `pnpm build`
Expected: SUCCESS

- [ ] **Step 2: Check types in web app**

Run: `pnpm --filter web check-types`
Expected: SUCCESS
