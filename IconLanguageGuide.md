# AMOS Icon Language Specification — SPRINT 75 (PART 3)

## Unified Iconography System

Every icon in the AMOS Industrial Digital Twin framework adheres to a standardized geometric language across six dimensions: **Stroke**, **Radius**, **Weight**, **Padding**, **Animation**, and **Hierarchy**.

---

## Icon Hierarchies

### 1. Primary Executive (`PrimaryExecutive`)
- **Stroke Width**: `2.2px`
- **Icon Size**: `24px` (Desktop: `28px`)
- **Container Radius**: `16px` (`rounded-2xl`)
- **Padding**: `14px` (`p-3.5`)
- **Badge Style**: Deep Caspian Navy (`bg-[#123D82]`) with Orange Accent (`text-[#FF7A1A]`)
- **Animation**: Smooth 300ms hover scale (`hover:scale-110`)

### 2. Secondary Functional (`SecondaryFunctional`)
- **Stroke Width**: `2.0px`
- **Icon Size**: `20px`
- **Container Radius**: `12px` (`rounded-xl`)
- **Padding**: `10px` (`p-2.5`)
- **Badge Style**: Light Slate (`bg-slate-100 text-[#123D82]`)
- **Animation**: 200ms background transition

### 3. Metric Indicator (`MetricIndicator`)
- **Stroke Width**: `2.0px`
- **Icon Size**: `16px`
- **Container Radius**: `8px` (`rounded-lg`)
- **Padding**: `8px` (`p-2`)
- **Badge Style**: Status-driven translucent (e.g. `bg-emerald-500/10 text-emerald-600`)
- **Animation**: Pulse indicator for real-time telemetry

### 4. Decision Status (`DecisionStatus`)
- **Stroke Width**: `2.5px`
- **Icon Size**: `20px` / `24px`
- **Container Radius**: `16px` (`rounded-2xl`)
- **Padding**: `12px` (`p-3`)
- **Badge Style**: High-contrast white card with 2px status border
- **Animation**: Subtle 300ms tilt on hover (`hover:rotate-6`)

### 5. Ambient Decorative (`AmbientDecorative`)
- **Stroke Width**: `1.5px`
- **Icon Size**: `16px`
- **Container Radius**: `6px` (`rounded-md`)
- **Padding**: `6px` (`p-1.5`)
- **Badge Style**: Neutral slate gray (`text-slate-400`)
- **Animation**: Opacity transition
