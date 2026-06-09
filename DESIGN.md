# DESIGN SYSTEM: Pixel Gym RPG Quest

This document defines the core visual, layout, and component design system for the **Pixel Gym RPG Quest** (Stitch Project: `15458497766524685`), adapted as the launchpad for the frontend gym gamification app.

---

## 🎮 Brand & Style
The design system is built upon a high-energy, nostalgic aesthetic inspired by the **32-bit handheld gaming era**. It targets fitness enthusiasts who grew up with RPGs, translating physical exertion into digital progression.

The visual style is a hybrid of **Retro/Vaporwave** and **Brutalism**. It utilizes sharp edges, high-contrast borders, and a distinctive "chunky" interface that mimics RPG menus. The atmosphere is energetic and goal-oriented, evoking the feeling of a high-stakes boss battle where every workout is a "Level Up." The UI should feel like a physical cartridge game brought to the modern web—tangible, responsive, and unashamedly digital.

---

## 🎨 Color Palette
The palette is derived from classic handheld RPG aesthetics. **Primary Red** serves as the brand's core energy, used for critical actions and hero states. **Secondary Orange** provides warmth and progress-based highlights, ideal for experience bars and secondary buttons.

### Core Named Colors
| Color Variable | Hex Code | Description | Role / Usage |
| :--- | :--- | :--- | :--- |
| `primary` | `#bc0100` | Primary Red | Critical actions, active/hero states, core brand energy |
| `primary-container` | `#eb0000` | High-energy Red | Active states, primary highlight elements |
| `secondary` | `#924c00` | Darker Orange | Accent colors, secondary actions |
| `secondary-container` | `#f88400` | Secondary Orange | Experience/XP bars, highlights, warm accents |
| `background` | `#fbf9f8` | Off-White Accent | Main application background, warm vintage screen feel |
| `surface` | `#fbf9f8` | Surface White | Cards, modal backgrounds |
| `surface-dim` | `#dcd9d9` | Muted Surface | Inactive screens, background contrast |
| `on-surface` | `#1b1c1c` | Dark Grey | Text, borders, structural elements |
| `on-surface-variant`| `#603e39` | Muted Dark | Subtitles, helper text |
| `outline` | `#956d67` | Warm Brown-Grey | Decorative borders, grid dividers |
| `outline-variant` | `#ebbbb4` | Soft Pink-Grey | Light dividers, background details |
| `error` | `#ba1a1a` | Alert Red | Warning flags, health depletion, errors |

---

## font-family: Space Mono
This design system exclusively uses **Space Mono** (Google Fonts) to achieve a technical, monospaced look that mirrors classic in-game dialogue and stat screens.

### Typography Hierarchy
| Style | Font Family | Size | Weight | Line Height | Letter Spacing | Case / Transform |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `headline-xl` | Space Mono | `48px` | `700` | `1.1` | `-0.05em` | Heavy titles / Levels |
| `headline-lg` | Space Mono | `32px` | `700` | `1.2` | `-0.02em` | Main section headings |
| `headline-md` | Space Mono | `24px` | `700` | `1.2` | Normal | Subheadings / Dialog titles |
| `body-lg` | Space Mono | `18px` | `400` | `1.5` | Normal | Highlighted body copy |
| `body-md` | Space Mono | `16px` | `400` | `1.5` | Normal | Standard body copy / Logs |
| `label-lg` | Space Mono | `14px` | `700` | `1.0` | Normal | UPPERCASE (Buttons, Tags) |
| `label-sm` | Space Mono | `12px` | `700` | `1.0` | Normal | UPPERCASE (Metadata, Stats) |
| `headline-lg-mobile` | Space Mono | `28px` | `700` | `1.2` | Normal | Main headings on mobile |

---

## 📐 Layout & Spacing
The layout follows a **Fixed Grid** philosophy, treating the browser window as a "game screen." The base spacing unit is 4px, ensuring all elements align to a "pixel" grid.

*   **Grid System:** 12-column grid for desktop. Instead of fluid percentages, components snap to **4px increments**.
*   **Base Unit:** `4px`
*   **Gutters:** `16px` (rigid)
*   **Desktop Margin:** `32px`
*   **Mobile Margin:** `16px` (serves as a mandatory "safe zone" preventing borders from touching the device edge)
*   **Max Container Width:** `1200px`

---

## 🧱 Elevation & Depth
Depth in this design system is strictly achieved through **Bold Borders** and **Hard Shadows**. Traditional ambient blurs are forbidden.

*   **Level 0 (Floor):** Background canvas (`#fbf9f8`).
*   **Level 1 (Card):** Surface with a `4px` Dark Grey (`#1b1c1c`) border.
*   **Level 2 (Active/Raised):** Same as Level 1, but with a `4px` or `8px` solid Dark Grey shadow offset to the bottom-right (no blur).
*   **The "Mechanical Click" Interaction:** To create a "pressed" effect for buttons, the shadow disappears, and the element translates `4px` down and `4px` right.

---

## ⬡ Shapes
*   **Corner Radius:** Strictly `0px` (sharp corner bevels only, no rounding).
*   **Borders:** Heavy, structured borders defining pixel grids. Inner nested borders use `2px` while outer boundaries use `4px`.

---

## 🧩 Components Specification

### 1. Buttons
*   **Style:** Chunky rectangular buttons with a `4px` solid Dark Grey (`#1b1c1c`) border.
*   **Primary:** Primary Red (`#bc0100`) background with white uppercase text. Must feature a `4px` hard bottom-right shadow.
*   **Hover:** Shadow grows to `6px`.
*   **Active:** Shadow vanishes (`0px`), button translates `4px` down and `4px` right.

### 2. RPG Cards
*   **Style:** Resembles RPG text/dialogue boxes. Features a white/off-white background, a `4px` Dark Grey border, and a secondary `2px` inner border framing the content.
*   **Dividers:** Headers are separated from body sections by a solid `4px` horizontal line.

### 3. Input Fields
*   **Style:** Sharp rectangular boxes with a `2px` Dark Grey border.
*   **Focus State:** Border thickness increases to `4px` or changes to Primary Red (`#bc0100`).
*   **Font:** Monospaced Space Mono for placeholder and input values to mimic a command line interface.

### 4. Progress Bars (XP & Stamina Bars)
*   **Style:** A Dark Grey outer container with a `2px` inset effect.
*   **Fills:** Experience bar uses Secondary Orange (`#f88400`). Health/Stamina uses Primary Red (`#bc0100`).
*   **Visuals:** Fills are divided into blocky segments mimicking a pixelated loading bar (no gradients, no rounded ends).

### 5. Chips & Badges
*   **Style:** Tiny, sharp-edged rectangles with a `2px` Dark Grey border.
*   **Colors:** Secondary Orange (`#f88400`) for achievements and milestones; Dark Grey (`#5b5c5c`) for system metrics.

### 6. Lists & Menu Items
*   **Style:** Styled like classic in-game selection menus. Each item is a row separated by a `2px` bottom border.
*   **Selection Cursor:** Hovering triggers a red pixelated pointer (triangle or square cursor) appearing directly to the left of the item text.
