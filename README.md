# Step Match · Live

Clickable prototype of the Step Match live screen, built from the Figma page "live step match".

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

| Path | What is in it |
| --- | --- |
| `src/main.tsx` | Entry point; loads the stylesheets and renders `App` |
| `src/App.tsx` | White page, phone frame, scaling, and the state the Try variants panel controls |
| `src/theme.css` | Colour tokens and the 4 player colour pairs (`data-pair`), fonts |
| `src/styles.css` | Shared component and layout styles |
| `src/screen.css`, `src/info.css`, `src/variants.css` | Live screen, info sheets, and the 2× Shoe variants |
| `src/motion.ts` | Every duration, easing and spring |
| `src/screen/` | The live screen: `LiveScreen`, `Hero`, `LeadCircle`, `Content`, `Collapsed`, sheets, `Takeover`, `BigJump`, `Alert`, `Torty`, and `data.ts` (the match numbers) |
| `src/panel/` | The Try variants panel: `OptionsPanel.tsx` and `options.ts` (every option, and how it is kept in the address) |
| `src/components/` | Shared pieces: `atoms`, `molecules`, `shoe` (button, sheet, card), `analytics`, `breakdown`, `variants`, `ready`, `fire`, `animated` |
| `public/assets/` | Avatars, Torty, shoe, info-sheet art and icons |
| `scripts/` | `check-fonts.mjs` and the small headless-Chrome driver it uses |

## Try variants

The panel (a side column on wide screens, a button under 700px) holds the colour pair, the 2× Shoe variants, and the demo states. Every choice is kept in the address, for example `?colours=green-plum`, so a link opens the same view. A choice that is missing or unknown falls back to the default, marked with a dot in the panel.

Colour pairs are `data-pair` values on the phone, defined in `src/theme.css`. The default is Violet × Tangerine: you are tangerine, Saksham is violet.

## Fonts and motion

- **Fonts:** headings, numbers and scores use Excon (`--font-heading`, the variable file from Fontshare). All other text uses Helvetica Neue (`--font-body`), falling back to Helvetica and Arial.
- **Helvetica Neue is not self-hosted:** there is no licensed font file in the repo, so it comes from the visitor's system. Devices without it (most Windows and Android) show Helvetica or Arial.
- **Font check:** `npm run check:fonts` opens the main screens and sheets in headless Chrome and fails if any text asks for, or is drawn in, another face.
- **Reduced motion:** with `prefers-reduced-motion`, numbers show their final values, the flames are still and nothing loops.

## Notes on the prototype

- **Static values:** timers do not tick. The match numbers come from `src/screen/data.ts`.
- **Inert controls:** back, help, chat and the "How 2× Shoes work" link press down but do nothing.
