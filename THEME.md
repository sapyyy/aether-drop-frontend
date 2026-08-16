# Design System & Theme Specification

> **Base Theme Reference Document**  
> This file defines the design language, color tokens, typography scales, glassmorphism physics, tactical dark mode architecture with perimeter light source flares, View Transitions API specifications, and component blueprints for the application. Refer to this specification when modifying existing views or creating new pages.

---

## 1. Aesthetic Identity & Vision

- **Default Theme**: **Tactical Dark Mode (Obsidian & Perimeter Beacons)**.
- **Design Persona**: Ethereal Spatial Glassmorphism & Tactical Node Interface.
- **Visual Thesis**:
  - **Dark Mode (Default)**: Pure pitch matte dark canvas (`#09090C`) with precision transit gridlines and **strategically localized perimeter light flares** (Crimson relay node, amber telemetry waypoint, and electric cyan vault pulse ring). Solid frosted obsidian panels (`rgba(17, 17, 23, 0.88)`) with `20px` backdrop blur ensure zero visual overlap or collision with background art.
  - **Light Mode (Optional Toggle)**: Ultra-clean, airy interface floating above a sunlit organic rolling-hills landscape.
- **Core Subject**: Universal, zero-friction 50MB transfer hub (Files, Images, Text & Code Snippets) accessible from any browser or device worldwide.

---

## 2. Color Palette & Token System

### Dark Mode (Default — `[data-theme="dark"]`)
| Token | Hex / Value | Usage |
|---|---|---|
| `--bg-canvas` | `#09090C` | Pure matte obsidian dark canvas (no blue/navy tint) |
| `--bg-surface` | `#111115` | Deep matte charcoal surface for cards and modals |
| `--bg-surface-elevated` | `#16161B` | Modal footers and elevated card surfaces |
| `--bg-input` | `rgba(24, 24, 30, 0.85)` | Darkened input, textarea, and list item backgrounds |
| `--text-primary` | `#FAF9FB` | Crisp, high-contrast headings and labels |
| `--text-secondary` | `#A8A8B3` | Muted slate secondary metadata and descriptions |
| `--text-muted` | `#6E6E7A` | Hairline dividers, captions, and timestamps |
| `--accent-rose` | `#EF4444` | **Pinpoint Crimson Beacon Flare** & Primary Accents |
| `--accent-amber` | `#F59E0B` | **Pinpoint Amber Telemetry Waypoint** |
| `--accent-sky` | `#06B6D4` | **Pinpoint Cyan Depot Pulse Ring** |
| `--accent-dark` | `#FFFFFF` | Solid high-contrast white pill CTA buttons |
| `--accent-dark-shadow` | `0 6px 20px -2px rgba(0, 0, 0, 0.6)` | Minimal clean depth shadow |
| `--glass-bg` | `rgba(17, 17, 23, 0.88)` | Matte charcoal glass with `backdrop-filter: blur(20px)` |
| `--btn-outline-border` | `rgba(255, 255, 255, 0.07)` | **Ultra-minimal hairline outline** |

### Light Mode (`:root`)
| Token | Hex / Value | Usage |
|---|---|---|
| `--bg-canvas` | `#F8FAFC` | Light atmospheric canvas background |
| `--bg-surface` | `#FFFFFF` | Solid white elements & modal cards |
| `--bg-input` | `rgba(248, 250, 252, 0.85)` | Textarea and input field background |
| `--text-primary` | `#090D1A` | Deep obsidian headings and high-contrast labels |
| `--text-secondary` | `#475569` | Subtitles, helper text, and secondary information |
| `--text-muted` | `#94A3B8` | Watermarks, placeholders, and meta timestamps |
| `--accent-rose` | `#E11D48` | Crimson red / rose pill badges and alerts |
| `--accent-dark` | `#0B0F19` | Main primary CTA buttons (Solid obsidian pill) |
| `--btn-outline-border` | `rgba(203, 213, 225, 0.8)` | Shimmering border for ghost/outline pills |

---

## 3. UI Consistency & Window Blueprints

### 1. Navigation & Theme Toggle
- **Navbar Theme Toggle**: The single canonical theme toggle with diagonal View Transitions API animation and dynamic hover rotation.
- **Left Dock Navigation** ([SideSocialBar.jsx](file:///c:/Users/ghosh/OneDrive/Desktop/Antigravity/AetherDrop/src/components/SideSocialBar.jsx)):
  - Top action is **New Drop** (`<UploadCloud />`) with active glowing highlight.
  - Secondary actions: **Enter PIN** (`<KeyRound />`), **Recent Transfers** (`<Clock />`), **Paste Clipboard** (`<ClipboardPaste />`), **Network Status** (`<Send />`).
  - Unified micro-hover animation: `transform: scale(1.08) rotate(4deg)` with rose border glow.

### 2. Modals & Modal Windows
All modal windows adhere to strict contrast and token standards:
- **`DropDeckModal`**: Dark frosted card, dark inputs, dark select dropdowns, responsive 50MB file drag-and-drop & code snippet editor.
- **`ReceiveModal`**: 6-digit punch-box grid with glowing crimson focus rings and decrypted file/text cards.
- **`RecentTransfersModal`**: Dark list drawer with view actions and instant purge.
- **`TransferSuccessModal`**: High-contrast punch-PIN display, scan QR card, countdown timer, and one-click copy links.

---

## 4. Spacing & Non-Overlapping Layout Architecture

- **Z-Index Hierarchy**:
  - `z-index: 0`: Background canvas & perimeter light flares (low opacity, non-interactive).
  - `z-index: 10`: Main hero section, feature grid, and floating status cards.
  - `z-index: 50`: Navigation bar & bottom privacy pill.
  - `z-index: 60`: Floating left action dock.
  - `z-index: 100`: Modal backdrop & popup dialogs.
  - `z-index: 200`: Toast alert stack.
- **Solid Matte Blur**: All cards utilize `backdrop-filter: blur(20px)` and high opacity surfaces (`0.88` - `0.96`), preventing background vector lines from colliding with foreground text.
