# Step Match · Live

Clickable prototype of the Step Match live screen, built from the Figma page "live step match" (Components v2 and Screens v2).

Vite, React, TypeScript, Framer Motion and plain CSS.

## Run

```bash
npm install
```

```bash
npm run dev
```

## Build and deploy

```bash
npm run build
```

```bash
vercel deploy
```

Vercel detects Vite on its own, so there is no config file.

## Where things live

| File | What is in it |
| --- | --- |
| `src/theme.css` | Colour tokens, the 4 player colour pairs, `--font-heading` and `--font-body` |
| `src/motion.ts` | Every duration, easing and spring |
| `src/data.ts` | Match numbers, before and after Refresh |
| `src/components/animated.tsx` | Count-up numbers and fade-ups |
| `src/styles.css` | All component and layout styles |
| `src/App.tsx` | White page, phone frame, control bar (colour pair, arena tone, Reset) |
| `src/screens/LiveScreen.tsx` | The live screen and its state (boosted, sheet, collapse) |
| `src/screens/Takeover.tsx` | The 2× takeover |
| `public/assets/` | Avatars, Torty, shoe and flame, icons |

## Components

Names and props follow the Figma components.

| File | Components |
| --- | --- |
| `components/atoms.tsx` | StatusBar, IconButton, ShoeIcon, CountBadge, LeadBar (Hallway), StatChip, SyncLabel, VSBadge, TimePill, Glyph |
| `components/molecules.tsx` | Avatar (Crown, Boosted), Button, Note, SwipeHint, TortyTip (Bubble), ScoreBlock, GapCard, TopBar |
| `components/arena.tsx` | Arena (3 tones, all 8 states), ArenaCollapsed |
| `components/shoe.tsx` | ShoeButton (Raised, all 5 states), BottomBar, ShoeRow, SlotOption, Tabs, SheetHeader, ShoeSheet (all 6 states), ShoesCard (V1 "2x Shoes card" in v2 style) |
| `components/analytics.tsx` | PointsOverview, HourRow, Legend, SegmentedToggle |

`Pressable` (the 96% tap), `CountUp` and `FadeUp` are helpers with no Figma counterpart.

## Screens and states

| Screen or state | How to get there | Code |
| --- | --- | --- |
| Live (home), you lead 794 vs 647 | Load, or Reset | `LiveScreen`, `Arena state="Leading"` |
| Scrolled: collapsed bar, Hour by hour, 2× Shoes | Scroll, or tap the swipe hint or the peek | `ArenaCollapsed` in `LiveScreen` |
| 2× Shoes card: You / Saksham | Toggle in the card | `ShoesCard` |
| Slot picker from the card | Activate on Shoe 1 | `LiveScreen` |
| Torty tip dismissed | Its ✕; Reset brings it back | `LiveScreen` |
| Refresh: Saksham syncs (647 → 668) | Refresh button, once per run | `LiveScreen`, `data.ts` |
| Arena tone: Light / Medium / Dark, with any colour pair | Control bar | `Arena tone`, `ArenaCollapsed tone`, tone tokens in `theme.css` |
| Back to the top | Tap the collapsed bar | `LiveScreen` |
| Chart toggle: Steps / Spread | Toggle in Hour by hour | `PointsOverview` |
| Hourly breakdown open / closed | Show / Hide | `PointsOverview` |
| Shoe sheet, ready | Tap the Shoe button | `ShoeSheet state="You · Ready"` |
| Shoe sheet, Saksham's Shoes | Saksham tab | `ShoeSheet state="Opponent"` |
| Slot picker (Now / Next) | Use | `ShoeSheet state="You · Pick slot"` |
| 2× takeover (about 1.2 s) | Activate | `Takeover` |
| Boosted live screen, Shoe button Live, badge 1 | After the takeover | `Arena state="You boosted"`, `ShoeButton state="Live"` |
| Shoe sheet, live | Tap the Shoe button while boosted | `ShoeSheet state="You · Live"` |

The sheet closes with ✕, a tap outside it, or a drag down.

## Fonts and motion

- **Fonts:** headings, numbers and scores use Excon (`--font-heading`, the variable file from Fontshare). All other text uses Helvetica Neue (`--font-body`), falling back to Helvetica and Arial.
- **Helvetica Neue is not self-hosted:** there is no licensed font file in the repo, so it comes from the visitor's system. Devices without it (most Windows and Android) show Helvetica or Arial.
- **Font check:** `npm run check:fonts` opens every screen and state of both versions in headless Chrome and fails if any text asks for, or is drawn in, another face.
- **Reduced motion:** with `prefers-reduced-motion`, numbers show their final values, the flames are still and nothing loops.

## Notes on the prototype

- **Spread chart:** Figma has only one day chart, so the Spread toggle switches but the drawing stays the same.
- **Next slot:** Activate goes to the boosted screen for either slot. The Scheduled state exists in the components but is not part of this flow.
- **Sheet shadow:** there is no dark backdrop, so the sheet has a soft top shadow to separate it from the screen.
- **Inert controls:** back, help, chat, rewards and the "How 2× Shoes work" link press down but do nothing.
- **Static values:** timers do not tick, and the Hour by hour chart and table do not change on Refresh.

## Versions

The control at the top left switches between **v2 · Previous** and **v3 · Latest** (default). The choice is remembered, and `?v=2` or `?v=3` also works.

v3 lives in `src/v3/` and imports v2 components wherever nothing changed: new hero with player bars, lead pill, Match summary, Torty in the bottom bar, info sheets (your steps, Match Points, Spread Score and Saksham's points, in `InfoSheets.tsx`), the Booster Card sheet, and its own motion tokens in the v3 block of `src/motion.ts`. Each Refresh tap moves to new numbers; the second one changes the lead.

