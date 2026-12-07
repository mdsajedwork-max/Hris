## Context

The final-stage banner (stage 8) shows white text over a WebGL silk at `#10b981` with a `PATTERN_FLOOR` of 0.72 (folds brighten toward white with a small sheen). White on emerald-500 is about 2.5:1. Type sizes are 10px eyebrow, 14px headline, 11px meta; the icon chip is `bg-white/20`; the secondary button is `bg-white/15` with a thin border.

## Goals / Non-Goals

**Goals:**
- AA contrast for all banner text; stronger hierarchy; a pop icon; obvious primary CTA.

**Non-Goals:**
- Changing other stages, banner layout, or silk motion.

## Decisions

### Decision 1: Deepen the silk at the source
Set the silk colour to about `#047857` (emerald-700) and keep folds gentle (floor about 0.78-0.85, sheen reduced). Brightest fold stays no lighter than about emerald-600 so white text keeps >= 4.5:1. Preferred over a text scrim because it also makes the banner look richer.

### Decision 2: Type scale and shadow
Headline `text-base`/`text-lg font-extrabold`; meta `text-xs text-white/90`; eyebrow `text-[11px] font-bold text-white/90`; add `[text-shadow:0_1px_2px_rgb(0_40_20/0.35)]` on final-stage text only.

### Decision 3: Icon chip
Final stage: `bg-white text-status-present-text` (deep green icon), 40px, `shadow-md`, subtle ring.

### Decision 4: CTA hierarchy
Primary: solid white, `h-10`, `text-emerald-800 font-extrabold`, leading icon, `shadow-lg`, hover lift. Secondary: transparent, `border-[1.5px] border-white/70 text-white`, hover `bg-white/15`. Order: secondary then primary (right-most). Primary = Archive File; secondary = View Executed Voucher. Headline: "Case closed. Archive the file." Meta unchanged.

## Risks / Trade-offs

- A darker green shifts the "success" colour from the rest of the page; acceptable for the terminal state.
- Contrast is verified visually and by colour maths; animated folds may vary, so keep fold floor conservative.
- Swapping the primary to Archive makes voucher access one step quieter; user can flip the roles.
