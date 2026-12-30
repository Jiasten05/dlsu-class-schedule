# Design System: DLSU Class Schedule Generator

## Direction
- **Mode:** Operate (weekly class schedule workspace, ArchersHub importer, and printable/shareable timetable exporter)
- **Visual System:** Apple HIG Two-Layer Liquid Glass shell (matching `dlsu-gpa-calculator`, Dark default with Light toggle) paired with a rounded-bento `CLASS SCHEDULE` board styled with the user's 9-shade DLSU green palette.
- **Layer Discipline:** Liquid Glass translucency (`backdrop-filter: blur(28px) saturate(190%)`) applies strictly to the floating top navigation bar and modal sheets (`<dialog>`). The schedule board, course list, and conflict inspector stay on solid, high-legibility opaque surfaces.

## User DLSU Green Palette (9-Shade Ramp)
- `--dlsu-900`: `#276221` (deep forest green; primary Light-mode accent and dark course fill)
- `--dlsu-800`: `#3b8132` (pine green; hover Light accent and deep course fill)
- `--dlsu-700`: `#46923c` (emerald forest; balanced course fill)
- `--dlsu-600`: `#52a447` (mid Lasallian green; balanced course fill)
- `--dlsu-500`: `#5bb450` (primary Dark-mode interactive accent and bright course fill)
- `--dlsu-400`: `#72bf6a` (fresh leaf green; high-contrast Dark tint and course fill)
- `--dlsu-300`: `#8bca84` (soft fern green; course fill with dark ink)
- `--dlsu-200`: `#acd8a7` (pastel sage green; course fill with dark ink)
- `--dlsu-100`: `#cce7c9` (pale mint green; soft tint and course fill with dark ink)

Each of the 9 shades carries a paired WCAG AA (`>= 4.5:1`) foreground ink color (white `#FFFFFF` on `#276221` through `#46923c`, and deep forest `#0D240B` on `#52a447` through `#cce7c9`, adjusted cleanly per theme so every course code, room pill, and timestamp passes contrast checks).

## App Shell Surfaces
- **Dark (Default):** Canvas `#000000`, grouped card `#1C1C1E`, elevated surface `#2C2C2E`, subtle ambient emerald radial glow behind the sticky Liquid Glass topbar, primary ink `#FFFFFF`, secondary ink `rgba(235, 235, 245, 0.72)`.
- **Light:** Grouped canvas `#F2F2F7`, card `#FFFFFF`, elevated `#FFFFFF`, primary ink `#000000`, secondary ink `rgba(60, 60, 67, 0.76)`.
- **Semantics:** Pass/Active `#5bb450` (Dark) / `#276221` (Light), Info/Seminar `#ff9f0a` (Dark) / `#b85000` (Light), Hard Conflict `#ff453a` (Dark) / `#d70015` (Light).

## Rounded-Bento Schedule Board Themes
1. **Stone Paper (Default Export & Reference Match):** Warm stone background `#E4E4DF`, cell surface `#E4E4DF`, crisp `1.25px` `#232320` rounded-outline cells (`16px` radius), `#1D1D1B` typography, course blocks filled from the 9-shade DLSU green palette.
2. **Dark OLED:** Pure `#111312` board ground, `1px` `rgba(255, 255, 255, 0.16)` rounded cell borders, elevated dark cells `#181B19`, luminous DLSU green course blocks.
3. **Clean Light:** Pure `#FFFFFF` paper canvas, `1px` `#D1D1D6` rounded cell borders, `#1C1C1E` ink, crisp high-contrast DLSU green course blocks.

## Typography & Icons
- **UI Sans:** `-apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display", "Segoe UI Variable", "Segoe UI", system-ui, Helvetica, Arial, sans-serif`.
- **Tabular Monospace (times, unit counts, section/room codes):** `"SF Mono", ui-monospace, SFMono-Regular, "Cascadia Mono", Menlo, Consolas, monospace` with `font-variant-numeric: tabular-nums`.
- **Icons:** Inline SF Symbols-style SVG icons (`24x24` viewBox, `1.8px-2px` round stroke) on all nav actions, grouped section icon tiles, online/room chips, conflict indicators, and empty states.

## Layout & Breakpoints
- **Desktop (`>= 1080px`):** Sticky floating Liquid Glass `.topbar` (`max-width: 1380px`) over a two-column workspace: rounded-bento Schedule Board (`minmax(0, 1fr)`) on the left, Schedule Inspector and Courses rail (`380px`) on the right.
- **Tablet & Mobile (`< 1080px`):** Stacked layout with horizontally scrollable schedule board wrapper (preventing cramped columns), touch-safe `>= 44px` controls, and bottom-friendly modal sheets.
