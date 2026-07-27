# UI OVERVIEW
## ExamPrep Pro — Design System, Components & Layout Patterns

**Document Version:** 1.0  
**Status:** Approved  
**Last Updated:** 2026-07-27  

---

## 1. Design Philosophy

ExamPrep Pro is a professional assessment platform. The UI must communicate seriousness, clarity, and trust. The design language draws from enterprise SaaS and modern HR-tech platforms.

**Core Principles:**
- **Clarity First:** Every screen has one primary action. No visual noise.
- **Progress Visibility:** The candidate always knows where they are and how much time remains.
- **Calm Professionalism:** No bright gamified visuals. Use a restrained, corporate-grade palette.
- **Accessibility-Adjacent:** Clear contrast ratios, large touch targets, visible focus states.

---

## 2. Color Palette

### Primary Palette
| Token | Value | Usage |
|-------|-------|-------|
| `primary-900` | `#0F172A` | Page backgrounds (dark mode variant) |
| `primary-800` | `#1E293B` | Card backgrounds, sidebars |
| `primary-700` | `#334155` | Borders, dividers |
| `primary-500` | `#64748B` | Secondary text, placeholders |
| `primary-100` | `#F1F5F9` | Light page background |
| `primary-50` | `#F8FAFC` | Off-white surfaces |

### Accent Palette
| Token | Value | Usage |
|-------|-------|-------|
| `accent-600` | `#2563EB` | Primary buttons, active states, links |
| `accent-500` | `#3B82F6` | Hover states |
| `accent-100` | `#DBEAFE` | Selected backgrounds, light badges |

### Status Colors
| Token | Value | Usage |
|-------|-------|-------|
| `success-500` | `#22C55E` | Answered state, success messages |
| `success-100` | `#DCFCE7` | Success background |
| `warning-500` | `#F59E0B` | Timer amber warning |
| `warning-100` | `#FEF3C7` | Warning background |
| `danger-600` | `#DC2626` | Timer red alert, errors |
| `danger-100` | `#FEE2E2` | Error background |
| `neutral-400` | `#9CA3AF` | Unanswered navigator states |

### Light Mode (Default)
- Background: `primary-50` (`#F8FAFC`)
- Surface (cards): White
- Text Primary: `primary-900` (`#0F172A`)
- Text Secondary: `primary-500` (`#64748B`)
- Border: `primary-200` (`#E2E8F0`)

---

## 3. Typography

**Font Family:** `Inter` (Google Fonts)  
**Fallback:** `system-ui, -apple-system, sans-serif`

| Scale | Size | Weight | Usage |
|-------|------|--------|-------|
| `text-3xl` | 30px | 700 | Page titles |
| `text-2xl` | 24px | 600 | Section headings |
| `text-xl` | 20px | 600 | Card headings |
| `text-lg` | 18px | 500 | Sub-headings, question text |
| `text-base` | 16px | 400 | Body text, options |
| `text-sm` | 14px | 400 | Meta text, labels, helper text |
| `text-xs` | 12px | 400 | Badges, timestamps |

**Line Height:** 1.6 for body text, 1.2 for headings.

---

## 4. Spacing System

Uses TailwindCSS default 4px base spacing scale.

| Token | Size | Common Usage |
|-------|------|-------------|
| `p-2` | 8px | Dense padding (badges, chips) |
| `p-4` | 16px | Card inner padding |
| `p-6` | 24px | Section padding |
| `p-8` | 32px | Page padding |
| `gap-4` | 16px | Component gaps |
| `gap-6` | 24px | Section gaps |
| `gap-8` | 32px | Page-level gaps |

---

## 5. Component Library

### 5.1 Button
Variants: `primary`, `secondary`, `ghost`, `danger`

```
[Primary]   ? accent-600 bg, white text, hover accent-500
[Secondary] ? white bg, primary-700 border, primary-800 text
[Ghost]     ? transparent, accent-600 text, hover accent-100 bg
[Danger]    ? danger-600 bg, white text
```

Sizes: `sm`, `md` (default), `lg`  
States: default, hover, focus, disabled, loading (spinner)

---

### 5.2 Card
```
White background
Rounded corners: rounded-xl (12px)
Shadow: shadow-sm (0 1px 2px rgba(0,0,0,0.05))
Border: 1px solid primary-200
Padding: p-6 (default)
```

---

### 5.3 Countdown Timer Display

**Module Timer (top-right header):**
```
+-----------------+
¦  ?  28:43       ¦  ? normal state (primary-800 text)
¦  ?  07:30       ¦  ? amber state  (warning-500 text)
¦  ?  01:15       ¦  ? red state    (danger-600 text, pulsing)
+-----------------+
```

**Question-Level Timer (large, centered above question):**
```
+--------------------------+
¦   PREPARATION TIME       ¦
¦        00:15             ¦  ? large mono font, countdown
+--------------------------+
```

Timer color transitions:
- >25% remaining: `primary-800` (default dark)
- 10–25% remaining: `warning-500` (amber)
- <10% remaining: `danger-600` (red) + CSS pulse animation

---

### 5.4 Question Navigator

```
+---------------------------------+
¦ Questions                       ¦
¦                                 ¦
¦  [1] [2] [3] [4] [5]           ¦
¦  [6] [7] [8] [9] [10]          ¦
¦                                 ¦
¦ Legend:                         ¦
¦  ¦ Answered   ? Unanswered      ¦
¦  ? Current                     ¦
+---------------------------------+
```

States per button:
- `Unanswered`: grey outline, grey number
- `Answered`: `success-500` background, white number
- `Current`: `accent-600` outline (2px), accent text

---

### 5.5 Progress Bar
Linear bar at top of module pages.

```
[????????????????????¦¦¦¦¦¦¦¦]
 Questions 4 of 10
```

- Filled portion: `accent-600`
- Empty portion: `primary-200`
- Height: 4px
- Animated transition on change

---

### 5.6 Webcam Preview

```
+----------------------------------------+
¦                                        ¦
¦         [LIVE VIDEO STREAM]            ¦  ? 16:9 ratio, mirrored
¦                                        ¦
¦   ?? RECORDING  ?  00:02:15 remaining  ¦  ? recording status overlay
+----------------------------------------+
```

- Border: 2px solid danger-600 when recording, neutral when idle
- Mirrored horizontally (`scaleX(-1)`)
- Rounded corners: `rounded-lg`

---

### 5.7 Waveform Visualizer

```
+----------------------------------------------------+
¦  |||  ||||  ||||||  ||||  |||  ||||  |  ||||  |||  ¦
¦  |||  ||||  ||||||  ||||  |||  ||||  |  ||||  |||  ¦
+----------------------------------------------------+
```

- Canvas element, full-width
- Bar color: `accent-500` when active, `primary-300` when idle
- Renders frequency domain data from AnalyserNode
- Smooth animation at 60fps via `requestAnimationFrame`

---

### 5.8 Badge / Status Chip

```
[? Not Started]   ? neutral-400 dot, grey bg
[? In Progress]   ? warning-500 dot, warning-100 bg
[? Completed]     ? success-500 dot, success-100 bg
```

---

### 5.9 Form Elements
- Input: border `primary-200`, focus ring `accent-500`, rounded-lg
- Select: same as input, custom arrow icon
- Radio button: accent-600 fill when selected
- Error state: border `danger-600`, error text below in `text-sm danger-600`

---

### 5.10 Confirmation Dialog (Modal)

```
+------------------------------------------+
¦  Submit Module?                          ¦
¦                                          ¦
¦  You are about to submit your responses  ¦
¦  for this section. This cannot be undone.¦
¦                                          ¦
¦         [Cancel]    [Submit Module]      ¦
+------------------------------------------+
```

- Backdrop: semi-transparent black overlay
- Dialog: white card, centered, max-w-md
- Submit button: danger variant (to signal finality)

---

## 6. Layout Patterns

### 6.1 Assessment Question Layout

```
+---------------------------------------------------------+
¦  HEADER: Logo | Module Name              Timer: 28:43   ¦
+---------------------------------------------------------¦
¦                                  ¦                      ¦
¦         MAIN CONTENT             ¦   QUESTION           ¦
¦         (Question text,          ¦   NAVIGATOR          ¦
¦          options, media)         ¦   (sidebar)          ¦
¦                                  ¦                      ¦
¦         [Previous] [Next ?]      ¦                      ¦
+---------------------------------------------------------+
```

- Main content: grows to fill width
- Navigator sidebar: fixed 240px width
- Header: sticky, 64px height

---

### 6.2 Centered Flow Layout (Consent, Instructions, Completion)

```
+------------------------------------------------------+
¦  HEADER: Logo                                        ¦
+------------------------------------------------------¦
¦                                                      ¦
¦              +-----------------------+               ¦
¦              ¦  CENTERED CARD        ¦               ¦
¦              ¦  (max-w-2xl, mx-auto) ¦               ¦
¦              ¦                       ¦               ¦
¦              ¦  [content]            ¦               ¦
¦              ¦                       ¦               ¦
¦              ¦  [Primary Action Btn] ¦               ¦
¦              +-----------------------+               ¦
¦                                                      ¦
+------------------------------------------------------+
```

---

### 6.3 Admin Layout

```
+------------------------------------------------------+
¦  ADMIN HEADER: Logo | ExamPrep Pro Admin             ¦
+------------------------------------------------------¦
¦                 ¦                                    ¦
¦   SIDEBAR       ¦   MAIN CONTENT AREA                ¦
¦   Navigation    ¦   (breadcrumb + page title)        ¦
¦   - Exams       ¦                                    ¦
¦   - Users       ¦   [dynamic content]                ¦
¦   - Attempts    ¦                                    ¦
¦   - Settings    ¦                                    ¦
¦                 ¦                                    ¦
+------------------------------------------------------+
```

- Sidebar: fixed 256px, `primary-800` background, white nav links
- Main content: `primary-50` background, padded `p-8`

---

### 6.4 Device Check Layout (Video Module)

```
+------------------------------------------------+
¦  HEADER                                        ¦
+------------------------------------------------¦
¦                                                ¦
¦  +------------------------+   +-------------+ ¦
¦  ¦   WEBCAM PREVIEW       ¦   ¦ CHECKLIST   ¦ ¦
¦  ¦   (16:9, mirrored)     ¦   ¦ ? Camera    ¦ ¦
¦  ¦                        ¦   ¦ ? Mic       ¦ ¦
¦  +------------------------+   ¦ Audio Level ¦ ¦
¦                               ¦ [¦¦¦¦¦¦¦]   ¦ ¦
¦                               +-------------+ ¦
¦                                               ¦
¦              [Continue ?]                     ¦
+------------------------------------------------+
```

---

## 7. Animation & Transitions

| Element | Animation |
|---------|-----------|
| Page transitions | Fade in/out (150ms ease) |
| Timer pulse (critical) | CSS `@keyframes pulse` (scale 1?1.05, opacity) |
| Progress bar fill | `transition-width 300ms ease` |
| Question navigator state change | `transition-colors 150ms ease` |
| Modal open/close | Scale + fade (200ms) |
| Waveform bars | `requestAnimationFrame` continuous render |
| Button hover | `transition-colors 100ms ease` |

---

## 8. Responsive Behavior

- Primary target: Desktop (1280px+)
- Minimum supported width: 1024px
- Layout does NOT collapse to mobile in Phase 1
- Images and media use `max-w-full` to prevent overflow
- At 1024px: sidebar navigator may collapse to icon-only variant
