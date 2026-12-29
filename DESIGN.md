# Todo Board — design

## Identity (2026-12-11): a kanban wall

**One line:** a kanban wall — tasks are sticky notes pinned to a cool off-white wall, coloured by list and held up
by a strip of tape, with hand-lettered headings.

- **Fonts** (`app/fonts.ts`, files in `public/fonts`): Kalam 700 (hand lettering) for the brand, the page title and
  the "Lists" label only; Work Sans for every task, label, button and count.
- **Palette** (tokens at the end of `app/globals.css`, re-pointing the App shell's `--as-*`; WCAG light / dark):
  wall `#edf0ee` / `#1a1d21` with a pin-dot grid, cards `#ffffff` / `#24282d`; ink `#1f2328` / `#eceff1` (13.8 /
  14.6); muted `#50565e` / `#a7adb4` (6.5 / 7.5); links and focus `#1d4ed8` / `#8ab4ff` (5.8 / 8.1); charcoal button
  `#262a2f` with white (14.4), in dark a pale `#eceff1` button with dark text (9.2+); control edges 4.1 / 4.3.
  Sticky notes: work `#fff3a3` / `#4a4316`, personal `#ffd9e2` / `#4d2733`, shopping `#d3eaff` / `#1e3a52`; on
  them ink 14.0+ / 8.8+, note-muted `#4a4a40` / `#d4cfbf` 6.9+ / 6.4+, Remove `#a3201f` / `#ffa39b` 5.9+ / 5.2+,
  checkbox ring = note-muted (≥ 3:1). Top rail `#262a2f` / `#0f1114`: brand 14.4 / 16.8, link `#fff3a3` 12.8 / 16.8.
- **Shapes:** notes with square corners and a slight tilt (none under reduced motion), a short drop shadow like
  paper off the wall; the composer is an index card with a red rule on top. Sidebar lists get a tilted note swatch.
- **Signature:** a strip of translucent tape on top of every note, the index card and the empty state. A just-added
  note keeps its colour and gets a green ring. Forced colors: notes get a CanvasText edge, tape is dropped.

## Structure

Since 2026-11-13 this app uses the shared App shell (`APP-SHELL.md`; tokens re-pointed as above): light/dark theme,
lists by area with open counts, an always-open quick-add, round checkboxes, priority pills and
undoable remove / clear. The earlier "Personal Dispatch" theme below is kept for history.

---

# Design system

## Overview

Todo Board is a personal dispatch room: tasks enter as assignments, then move through a ruled active board. The design treats attention as a finite queue rather than a collection of cards.

## Colors

- Dispatch blue: `#1D3850`
- Cream paper: `#F2EEE4`
- Paper rule: `#BCB4A7`
- Red action: `#D6513C`
- Priority yellow: `#E5B75B`
- Cleared green: `#849D78`

## Typography

- Display and task titles: `Iowan Old Style`, `Palatino Linotype`, Georgia.
- Labels, counts, and filters: system monospace.
- Supporting copy: Helvetica system sans.

## Layout

- Oversized dispatch statement, followed by a dark incoming-work strip.
- Tasks are a ruled queue with checkbox, priority, category, and removal action.
- Mobile preserves the queue order and turns secondary columns into stacked row metadata.

## Elevation & Depth

Depth comes from the dark dispatch strip and paper/ink contrast. Avoid floating card piles.

## Shapes

Square controls, hairline rules, and one red identity block. Priority is a compact label, not a pill-heavy dashboard.

## Components

- Dispatch bar
- Assignment form
- Filter tabs
- Task queue row
- Empty board state

## Do's and Don'ts

- Do make the active queue the main object.
- Do preserve clear priority and completion states.
- Don't imply team collaboration or remote sync.
- Don't turn every task into a rounded card.
