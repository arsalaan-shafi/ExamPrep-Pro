# DESIGN SYSTEM
## ExamPrep Pro — UI Primitives, Tokens & Component Library

**Document Version:** 1.0  
**Status:** Approved  
**Last Updated:** 2026-07-27  
**Supersedes:** UI_OVERVIEW.md (this document is the authoritative design reference)  

---

## 1. Design Principles

ExamPrep Pro's design language communicates **professional authority, calm clarity, and measurable progress**. Candidates are in a high-stakes context — the UI must reduce cognitive load, not add to it.

| Principle | Implementation |
|-----------|---------------|
| **Clarity over decoration** | One primary action per screen. No decorative chrome. |
| **State is always visible** | Timers, progress, and navigation status always on screen. |
| **Affordance is obvious** | Interactive elements look interactive. Disabled states are unmistakable. |
| **Transitions are purposeful** | Animation communicates state change, not style. |
| **Trust through consistency** | Every screen uses the same tokens. No one-off values. |

---

## 2. Design Tokens

### 2.1 Color System

All colors are defined as TailwindCSS custom tokens in `tailwind.config.ts`.

#### Neutral Scale
```
neutral-50:   #F8FAFC   — Page background
neutral-100:  #F1F5F9   — Section backgrounds, hover states
neutral-200:  #E2E8F0   — Borders, dividers
neutral-300:  #CBD5E1   — Input borders (default)
neutral-400:  #94A3B8   — Placeholder text, icon fills
neutral-500:  #64748B   — Secondary text, meta information
neutral-700:  #334155   — Navigation text, labels
neutral-800:  #1E293B   — Sidebar background, admin nav
neutral-900:  #0F172A   — Primary headings
neutral-950:  #020617   — Rich black (used sparingly)
```

#### Brand / Accent Scale
```
accent-50:    #EFF6FF   — Lightest accent, selected backgrounds
accent-100:   #DBEAFE   — Badge backgrounds, light highlights
accent-200:   #BFDBFE   — Active input rings
accent-500:   #3B82F6   — Hover state for primary actions
accent-600:   #2563EB   — Primary action color (buttons, links, active states)
accent-700:   #1D4ED8   — Pressed state
accent-900:   #1E3A8A   — Dark accent (admin sidebar active item)
```

#### Status Scale
```
success-100:  #DCFCE7   — Success badge background
success-500:  #22C55E   — Answered state, success icons
success-700:  #15803D   — Success text on light background

warning-100:  #FEF3C7   — Warning badge background
warning-400:  #FBBF24   — Timer amber threshold color
warning-600:  #D97706   — Warning icon and border

danger-100:   #FEE2E2   — Error badge background, error input fill
danger-500:   #EF4444   — Error icons, validation errors
danger-600:   #DC2626   — Timer red threshold, destructive actions
danger-700:   #B91C1C   — Destructive button hover
```

#### Reserved Semantic Tokens
```
color-background:        neutral-50
color-surface:           #FFFFFF
color-surface-raised:    neutral-100
color-border:            neutral-200
color-border-strong:     neutral-300
color-text-primary:      neutral-900
color-text-secondary:    neutral-500
color-text-disabled:     neutral-400
color-focus-ring:        accent-500
```

---

### 2.2 Typography

**Primary Font:** `Inter` (variable font, loaded from Google Fonts)  
**Monospace Font:** `JetBrains Mono` (timer display only)  
**Fallback:** `system-ui, -apple-system, BlinkMacSystemFont, sans-serif`

#### Type Scale

| Token | Font Size | Line Height | Font Weight | Usage |
|-------|-----------|-------------|-------------|-------|
| `text-display` | 36px / 2.25rem | 1.15 | 700 | Page hero titles |
| `text-heading-1` | 30px / 1.875rem | 1.2 | 700 | Primary page headings |
| `text-heading-2` | 24px / 1.5rem | 1.25 | 600 | Section headings |
| `text-heading-3` | 20px / 1.25rem | 1.3 | 600 | Card headings, sub-sections |
| `text-body-lg` | 18px / 1.125rem | 1.6 | 400 | Question text, scenario text |
| `text-body` | 16px / 1rem | 1.6 | 400 | Body copy, options, descriptions |
| `text-body-sm` | 14px / 0.875rem | 1.5 | 400 | Meta text, labels, helper text |
| `text-caption` | 12px / 0.75rem | 1.4 | 400 | Timestamps, footnotes, badges |
| `text-timer` | 48px / 3rem | 1.0 | 700 | Large countdown display |
| `text-timer-sm` | 24px / 1.5rem | 1.0 | 600 | Header timer display |

#### Font Weight Usage
```
400 — Body, descriptions, option text
500 — Emphasis, navigation labels  
600 — Sub-headings, button labels, card titles
700 — Primary headings, timer display
```

---

### 2.3 Spacing Scale

Follows TailwindCSS default 4px base.

| Token | Value | Common Usage |
|-------|-------|-------------|
| `space-1` | 4px | Icon padding, tight gaps |
| `space-2` | 8px | Badge padding, dense list gaps |
| `space-3` | 12px | Button padding (sm), compact card padding |
| `space-4` | 16px | Standard card padding, form field gaps |
| `space-5` | 20px | Component gaps |
| `space-6` | 24px | Section padding, card padding (default) |
| `space-8` | 32px | Section gaps, larger card padding |
| `space-10` | 40px | Page section spacing |
| `space-12` | 48px | Large layout gaps |
| `space-16` | 64px | Page-level vertical rhythm |

---

### 2.4 Border Radius

```
rounded-sm:   4px    — Tags, small chips
rounded:      6px    — Inputs, selects, small cards
rounded-md:   8px    — Buttons, form controls
rounded-lg:   12px   — Cards (default)
rounded-xl:   16px   — Large cards, panels
rounded-2xl:  20px   — Modal containers
rounded-full: 9999px — Badges, avatar circles, toggle pills
```

---

### 2.5 Shadow Scale

```
shadow-xs:  0 1px 2px 0 rgba(0,0,0,0.05)           — Subtle lift (inputs)
shadow-sm:  0 1px 3px 0 rgba(0,0,0,0.1),
            0 1px 2px -1px rgba(0,0,0,0.1)          — Cards (default)
shadow-md:  0 4px 6px -1px rgba(0,0,0,0.1),
            0 2px 4px -2px rgba(0,0,0,0.1)          — Floating elements
shadow-lg:  0 10px 15px -3px rgba(0,0,0,0.1),
            0 4px 6px -4px rgba(0,0,0,0.1)          — Modals, dropdowns
shadow-xl:  0 20px 25px -5px rgba(0,0,0,0.15)       — Overlay panels
```

---

### 2.6 Animation Tokens

| Token | Value | Usage |
|-------|-------|-------|
| `duration-fast` | 100ms | Hover color transitions |
| `duration-base` | 150ms | Standard transitions |
| `duration-moderate` | 200ms | Modal open/close |
| `duration-slow` | 300ms | Page transitions, progress bar |
| `ease-default` | `cubic-bezier(0.4, 0, 0.2, 1)` | Most transitions |
| `ease-spring` | `cubic-bezier(0.34, 1.56, 0.64, 1)` | Notification slides |

---

## 3. Component Library

> All components live in `shared/components/`. Both `candidate` and `admin` apps import from here.

---

### 3.1 Button

**Variants:** `primary`, `secondary`, `ghost`, `danger`, `link`  
**Sizes:** `sm`, `md` (default), `lg`  
**States:** default, hover, focus, active, disabled, loading

#### Specification

| Variant | Background | Text | Border | Hover Bg |
|---------|-----------|------|--------|----------|
| `primary` | accent-600 | white | none | accent-500 |
| `secondary` | white | neutral-700 | neutral-300 | neutral-100 |
| `ghost` | transparent | accent-600 | none | accent-50 |
| `danger` | danger-600 | white | none | danger-700 |
| `link` | transparent | accent-600 | none | none (underline on hover) |

#### Size Specification

| Size | Height | Padding H | Font Size | Icon Size |
|------|--------|-----------|-----------|-----------|
| `sm` | 32px | 12px | 14px | 14px |
| `md` | 40px | 16px | 16px | 16px |
| `lg` | 48px | 24px | 18px | 18px |

#### Behavior Rules
- Loading state: replaces label with `<Spinner>` component, disables click
- Disabled state: opacity-50, cursor-not-allowed, no hover/focus effects
- Full-width variant: `w-full` class prop
- Icon-only variant: equal width/height, centered icon
- Can render as `<a>` tag when `href` prop is provided

---

### 3.2 Card

**Variants:** `default`, `flat`, `elevated`

| Variant | Background | Border | Shadow |
|---------|-----------|--------|--------|
| `default` | white | neutral-200 (1px) | shadow-sm |
| `flat` | neutral-50 | neutral-200 (1px) | none |
| `elevated` | white | none | shadow-md |

**Props:**
- `padding`: `none`, `sm` (p-4), `md` (p-6, default), `lg` (p-8)
- `rounded`: `md`, `lg` (default), `xl`
- `as`: allow rendering as `div`, `article`, `section`

---

### 3.3 Modal

A full-screen overlay dialog. Used for confirmations and forms.

**Structure:**
```
<backdrop>                     ? fixed, inset-0, bg-black/50, z-50
  <dialog>                     ? centered, max-w-md, bg-white, rounded-2xl, shadow-xl
    <header>                   ? title + close button
    <body>                     ? scrollable content area
    <footer>                   ? action buttons, right-aligned
```

**Props:**
- `isOpen: boolean`
- `onClose: () => void`
- `title: string`
- `size`: `sm` (384px), `md` (512px, default), `lg` (672px)
- `closeOnBackdrop: boolean` (default true)
- `showCloseButton: boolean` (default true)

**Animation:** Scale from 95% to 100% + fade in (200ms ease-out) on open. Reverse on close.

---

### 3.4 Badge

**Variants:** `neutral`, `accent`, `success`, `warning`, `danger`  
**Sizes:** `sm`, `md` (default)

| Variant | Background | Text Color | Dot Color |
|---------|-----------|-----------|----------|
| `neutral` | neutral-100 | neutral-600 | neutral-400 |
| `accent` | accent-100 | accent-700 | accent-500 |
| `success` | success-100 | success-700 | success-500 |
| `warning` | warning-100 | warning-600 | warning-400 |
| `danger` | danger-100 | danger-700 | danger-500 |

**Props:**
- `variant`: one of above
- `dot`: boolean — show leading colored dot
- `label`: string

---

### 3.5 Loader / Spinner

**Variants:** `spinner`, `skeleton`, `dots`

**Spinner:**
- SVG circular spinner, `animate-spin`
- Sizes: `sm` (16px), `md` (24px, default), `lg` (40px)
- Color inherits from parent or explicit `color` prop

**Skeleton:**
- Gray rounded rectangle, `animate-pulse`
- Props: `width`, `height`, `rounded`
- Used as loading placeholder for cards, tables, text blocks

**Dots:**
- Three bouncing dots, for upload/processing states

---

### 3.6 Toast

Global notification system. Stacked at top-right of viewport.

**Types:** `success`, `error`, `warning`, `info`

| Type | Icon | Color |
|------|------|-------|
| `success` | CheckCircle | success-500 |
| `error` | XCircle | danger-600 |
| `warning` | AlertTriangle | warning-600 |
| `info` | InfoCircle | accent-600 |

**Behavior:**
- Auto-dismiss after 4 seconds (configurable via `duration` prop)
- Manual dismiss via close button
- Stacks (max 3 visible at once — oldest dismissed first)
- Slides in from right with `ease-spring` animation

**API:** Exposed as `useToast()` hook:
```typescript
const { toast } = useToast();
toast.success("Response saved.");
toast.error("Upload failed. Please try again.");
```

---

### 3.7 Input

Standard text input field.

**States:** default, focus, error, disabled

| State | Border | Ring | Background |
|-------|--------|------|-----------|
| Default | neutral-300 | none | white |
| Focus | accent-500 | accent-200 (2px) | white |
| Error | danger-500 | danger-200 (2px) | danger-50 |
| Disabled | neutral-200 | none | neutral-100 |

**Props:**
- `label`: string (renders above input)
- `helperText`: string (renders below input, neutral-500)
- `errorText`: string (renders below input, danger-600 — replaces helperText)
- `leftIcon`: ReactNode
- `rightIcon`: ReactNode
- `fullWidth`: boolean

---

### 3.8 Select

Dropdown select field. Same visual spec as Input.

**Custom arrow icon:** Replaces browser default chevron.  
**Options** rendered as native `<option>` elements.

---

### 3.9 CountdownTimer

**Two display modes:**

#### Header Timer (module-level, compact)
```
+------------------+
¦  ?  28:43        ¦  ? 24px mono font
+------------------+
```
- Renders in the `<AssessmentHeader>` component
- Right-aligned in the header bar

#### Large Timer (question-level, full-phase display)
```
+---------------------------------+
¦      PREPARATION TIME           ¦  ? label, text-caption, neutral-500
¦                                 ¦
¦           00:28                 ¦  ? 48px JetBrains Mono, bold
¦                                 ¦
¦    ¦¦¦¦¦¦¦¦¦¦¦¦¦¦¦¦¦¦¦¦¦        ¦  ? thin progress bar below digits
+---------------------------------+
```

**Color state transitions:**

| Remaining % | Text Color | Progress Bar Color |
|------------|-----------|------------------|
| > 25% | neutral-900 | accent-600 |
| 10–25% | warning-600 | warning-400 |
| < 10% | danger-600 | danger-600 |

**Additional behaviors:**
- At < 10%: applies `animate-pulse` to the digit display
- At 0: fires `onExpire` callback
- Uses `JetBrains Mono` font for digit display (prevents layout shift on digit change)

**Props:**
```typescript
interface CountdownTimerProps {
  seconds: number;              // Initial seconds
  onExpire: () => void;         // Called when reaches 0
  label?: string;               // Phase label (e.g., "PREPARATION TIME")
  variant: 'header' | 'large'; // Display mode
  paused?: boolean;             // Pause the countdown
}
```

---

### 3.10 QuestionNavigator

Sidebar grid of numbered question buttons.

**Structure:**
```
+----------------------------------+
¦  Questions                 5/10  ¦  ? heading + progress count
¦  ------------------------------- ¦
¦  [1] [2] [3] [4] [5]            ¦  ? 5 per row, wrapping grid
¦  [6] [7] [8] [9] [10]           ¦
¦  ------------------------------- ¦
¦  ¦ Answered  ? Unanswered        ¦  ? legend
¦  ? Current                       ¦
+----------------------------------+
```

**Button States:**

| State | Background | Border | Text | Icon |
|-------|-----------|--------|------|------|
| Unanswered | white | neutral-300 | neutral-500 | none |
| Answered | success-100 | success-500 | success-700 | ? |
| Current | accent-50 | accent-600 (2px) | accent-700 | none |
| Answered + Current | success-100 | accent-600 (2px) | success-700 | ? |

**Modes:**
- `interactive`: buttons are clickable (SJT, Numerical)
- `display-only`: buttons are not clickable (Video, Spoken — sequential only)

**Props:**
```typescript
interface QuestionNavigatorProps {
  questions: { id: string; index: number }[];
  answeredIds: Set<string>;
  currentIndex: number;
  onNavigate?: (index: number) => void;  // omit for display-only mode
}
```

---

### 3.11 QuestionCard

Wrapper card for any question content. Provides consistent framing.

```
+------------------------------------------------+
¦  Question 3 of 10          [Topic badge]       ¦  ? meta row
¦  --------------------------------------------  ¦
¦                                                ¦
¦  [Question text or media content]              ¦
¦                                                ¦
¦  --------------------------------------------  ¦
¦  [Previous]                          [Next ?]  ¦  ? footer action row
+------------------------------------------------+
```

**Props:**
- `questionNumber: number`
- `totalQuestions: number`
- `topicBadge?: string`
- `showNavigation: boolean`
- `onPrevious?: () => void`
- `onNext?: () => void`
- `nextLabel?: string` (default "Next")
- `nextDisabled?: boolean`

---

### 3.12 AssessmentHeader

Top navigation bar for the assessment shell.

```
+----------------------------------------------------------------------+
¦  [Logo]  Professional Assessment 2026          ? 28:43    [Avatar]  ¦
+----------------------------------------------------------------------+
```

- Fixed at top, height 64px
- Background: white, bottom border neutral-200, shadow-xs
- Left: Logo mark + exam title (neutral-900, heading-3)
- Center: Module name (neutral-500, body-sm)
- Right: CountdownTimer (header variant) + user avatar/menu

---

### 3.13 AssessmentSidebar

Right-side panel during active module questions.

```
+----------------------+
¦  QuestionNavigator   ¦
¦                      ¦
¦  Module Progress     ¦
¦  ¦¦¦¦¦¦¦¦¦¦  4/10    ¦
¦                      ¦
¦  Time Remaining      ¦
¦  ? 28:43             ¦
¦                      ¦
¦  [Review & Submit]   ¦  ? enabled after all answered
+----------------------+
```

- Fixed width: 256px
- Background: neutral-50
- Left border: neutral-200
- Scrollable if navigator overflows

---

### 3.14 ProgressBar

**Variants:** `linear`, `segmented`

**Linear:**
```
[¦¦¦¦¦¦¦¦¦¦¦¦¦¦¦¦¦¦¦¦¦¦¦¦¦¦¦¦¦¦¦¦]
 8 of 10 questions answered
```

**Segmented** (used in admin section completion view):
```
[¦][¦][¦][¦][?][?]
```

**Props:**
- `value: number` (current)
- `max: number` (total)
- `label?: string`
- `variant`: `linear` | `segmented`
- `color`: `accent`, `success`, `warning`

---

### 3.15 WebcamPreview

```
+----------------------------------------+
¦                                        ¦
¦         [LIVE VIDEO STREAM]            ¦
¦                                        ¦
+----------------------------------------+
```

- Aspect ratio: 16:9 enforced
- Transform: `scaleX(-1)` (mirrored)
- Border: 2px solid danger-600 when `recording={true}`
- Border: 2px solid neutral-300 when idle
- Rounded: rounded-xl
- Audio level meter below (optional, for device check)

**Props:**
- `stream: MediaStream | null`
- `recording: boolean`
- `showAudioMeter: boolean`

---

### 3.16 WaveformVisualizer

Canvas-based real-time audio frequency display.

- Width: 100% of container
- Height: configurable (default 80px)
- Renders frequency bar chart from AnalyserNode data
- Bar color: accent-500 when active, neutral-300 when idle
- Flatlines (all bars at minimum height) when not recording
- Smooth 60fps via `requestAnimationFrame`

**Props:**
- `analyserNode: AnalyserNode | null`
- `isRecording: boolean`
- `barCount?: number` (default 64)
- `barColor?: string`

---

### 3.17 Recorder

Composite component combining UI controls for a recording session.

**States:** `idle`, `preparing`, `recording`, `uploading`, `done`, `error`

```
[idle]       ?  "Start Recording" button
[preparing]  ?  Prep countdown visible, "Skip" option
[recording]  ?  WaveformVisualizer + recording timer + "Stop" button
[uploading]  ?  Progress bar + "Uploading..." text
[done]       ?  Checkmark + "Recorded" text + duration
[error]      ?  Error message + "Retry" button
```

This component is a pure UI wrapper. The actual recording logic lives in `useVideoRecorder` or `useAudioRecorder` hooks.

---

### 3.18 AudioPlayer

For Listen & Repeat and Listening Comprehension tasks.

```
+----------------------------------------------+
¦  ?  00:00 / 00:45   --------------------     ¦
¦                     Plays remaining: 2 of 2   ¦
+----------------------------------------------+
```

- Play/Pause button
- Scrubbing disabled (intentional — candidates cannot skip ahead)
- Play count indicator
- Auto-plays when `autoPlay={true}`

**Props:**
- `src: string`
- `maxPlays: number`
- `autoPlay?: boolean`
- `onPlayCountExhausted?: () => void`

---

## 4. Icon System

**Library:** `lucide-react`  
**Usage rules:**
- Icons are always used with a `size` prop matching the context (`16` for inline, `20` for buttons, `24` for standalone)
- Icons must always be accompanied by an accessible label when used alone (aria-label)
- No custom SVG icons — use Lucide or extend with documented exceptions

**Icon Vocabulary:**

| Icon | Lucide Name | Usage |
|------|------------|-------|
| Timer | `Clock` | Timer displays |
| Recording | `Circle` (filled) | Recording active indicator |
| Mic | `Mic` | Audio recording |
| Camera | `Video` | Video recording |
| Check | `Check` | Answered state |
| Check (circle) | `CheckCircle2` | Success states |
| Next | `ChevronRight` | Navigation |
| Previous | `ChevronLeft` | Navigation |
| Close | `X` | Dismiss, close |
| Alert | `AlertTriangle` | Warning states |
| Error | `XCircle` | Error states |
| Info | `Info` | Info states |
| Eye | `Eye` | View/review |
| Upload | `Upload` | Upload action |
| Play | `Play` | Audio playback |
| Pause | `Pause` | Audio pause |
| Stop | `Square` | Stop recording |
| Settings | `Settings` | Admin config |
| User | `User` | Candidate/user |
| Users | `Users` | User list |
| FileText | `FileText` | Exam/document |
| BarChart | `BarChart2` | Results/analytics |
| LogOut | `LogOut` | Logout action |

---

## 5. Layout System

### 5.1 Assessment Layout (Candidate)

```
+----------------------------------------------------------------------+
¦  AssessmentHeader (fixed, 64px)                                      ¦
+----------------------------------------------------------------------¦
¦                                                    ¦                 ¦
¦  Main Content Area                                 ¦  Assessment     ¦
¦  (flex-1, overflow-y-auto, p-8)                    ¦  Sidebar        ¦
¦                                                    ¦  (256px fixed)  ¦
¦  +--------------------------------------------+   ¦                 ¦
¦  ¦  QuestionCard                              ¦   ¦  Navigator      ¦
¦  ¦  (max-w-3xl, mx-auto)                      ¦   ¦  Progress       ¦
¦  +--------------------------------------------+   ¦  Timer          ¦
¦                                                    ¦  Submit btn     ¦
+----------------------------------------------------------------------+
```

### 5.2 Centered Flow Layout (Consent, Instructions, Completion)

```
+----------------------------------------------------------------------+
¦  AssessmentHeader (fixed, 64px)                                      ¦
+----------------------------------------------------------------------¦
¦                                                                      ¦
¦  +----------------------------------------+                         ¦
¦  ¦  Card (max-w-2xl, mx-auto, mt-16)      ¦                         ¦
¦  ¦  Title                                 ¦                         ¦
¦  ¦  Body text                             ¦                         ¦
¦  ¦  [Primary Action]                      ¦                         ¦
¦  +----------------------------------------+                         ¦
¦                                                                      ¦
+----------------------------------------------------------------------+
```

### 5.3 Admin Layout

```
+----------------------------------------------------------------------+
¦  Admin Header (fixed, 64px) — Logo + Admin badge + Avatar            ¦
+----------------------------------------------------------------------¦
¦  Admin Sidebar     ¦  Main Content                                   ¦
¦  (256px, fixed)    ¦  (flex-1, bg-neutral-50, p-8)                   ¦
¦  bg-neutral-800    ¦                                                  ¦
¦                    ¦  +------------------------------------------+   ¦
¦  [nav items]       ¦  ¦  Breadcrumb                              ¦   ¦
¦                    ¦  ¦  Page Title                              ¦   ¦
¦                    ¦  ¦  Actions row                             ¦   ¦
¦                    ¦  +------------------------------------------¦   ¦
¦                    ¦  ¦  Page content (tables, forms, etc.)      ¦   ¦
¦                    ¦  +------------------------------------------+   ¦
+----------------------------------------------------------------------+
```

---

## 6. Motion Design

### 6.1 Transition Reference

| Element | Property | Duration | Easing |
|---------|----------|----------|--------|
| Button hover | background-color | 100ms | ease |
| Input focus | border-color, box-shadow | 150ms | ease |
| Navigator button state | background-color, border | 150ms | ease |
| Progress bar width | width | 300ms | ease-out |
| Toast slide in | transform, opacity | 200ms | ease-spring |
| Modal open | transform (scale), opacity | 200ms | ease-out |
| Modal close | transform (scale), opacity | 150ms | ease-in |
| Page transition | opacity | 150ms | ease |
| Timer pulse (<10%) | opacity | 800ms | ease-in-out (infinite) |
| Recording indicator | opacity | 600ms | ease-in-out (infinite) |

### 6.2 Keyframe Definitions

**pulse:**
```css
@keyframes pulse {
  0%, 100% { opacity: 1; }
  50%       { opacity: 0.5; }
}
```

**slide-in-right:**
```css
@keyframes slide-in-right {
  from { transform: translateX(110%); opacity: 0; }
  to   { transform: translateX(0);    opacity: 1; }
}
```

**scale-in:**
```css
@keyframes scale-in {
  from { transform: scale(0.95); opacity: 0; }
  to   { transform: scale(1);    opacity: 1; }
}
```

---

## 7. Design Decisions Reference

| Decision | Choice | Reason |
|----------|--------|--------|
| Font | Inter | Neutral, legible, excellent at small sizes |
| Timer font | JetBrains Mono | Monospaced prevents layout shift on digit change |
| Primary color | Blue (accent-600) | Professional, trustworthy, high contrast on white |
| No dark mode (Phase 1) | Light only | Reduces scope; assessment platforms are typically light |
| Icon library | lucide-react | Clean, consistent stroke width; excellent TS types |
| CSS approach | TailwindCSS utilities | No dead CSS; design token enforcement via config |
| Animation library | CSS transitions only | No runtime overhead; sufficient for all needed animations |
| Min supported width | 1024px | Assessment platform is desktop-first |

---

## 8. Accessibility Baseline

Phase 1 implements accessibility fundamentals:

- All interactive elements have `:focus-visible` styles (2px ring, accent-500)
- All icon-only buttons have `aria-label`
- Form inputs are linked to labels via `htmlFor`/`id`
- Color is never the sole indicator of state (icons + labels accompany color)
- Timer announces expiry via `aria-live="assertive"` region
- Modals trap focus within the dialog when open
- `disabled` elements use `aria-disabled="true"` in addition to the HTML attribute
