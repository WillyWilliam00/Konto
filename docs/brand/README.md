# Konto brand assets

The Konto mark is a budget ring at 75% with a mint dot in the gap: the part you put aside.
It follows the "Notturno" design system (dark first, periwinkle accent, Sora).

![Startup animation preview](konto-splash-preview.gif)

## Files

| File                               | Use                                                       |
| ---------------------------------- | --------------------------------------------------------- |
| `konto-mark.svg`                   | Mark, dark theme colours, transparent background          |
| `konto-mark-light.svg`             | Mark, light theme colours                                 |
| `konto-mark-mono.svg`              | Mark in one colour (themed icons, notifications, widgets) |
| `konto-lockup-dark.svg`            | Mark + wordmark on dark backgrounds                       |
| `konto-lockup-light.svg`           | Mark + wordmark on light backgrounds                      |
| `konto-app-icon.svg`               | Square app icon with the navy background                  |
| `png/icon.png`                     | Expo `icon` (1024 px, full bleed)                         |
| `png/adaptive-icon-foreground.png` | Android adaptive icon foreground (1024 px, transparent)   |
| `png/adaptive-icon-monochrome.png` | Android 13+ themed icon (1024 px, white on transparent)   |
| `png/splash-icon.png`              | `expo-splash-screen` image (1024 px, transparent)         |
| `png/favicon.png`                  | Web favicon (48 px)                                       |

The adaptive and monochrome PNGs keep the mark inside the 66 dp safe zone of the 108 dp canvas,
so no launcher mask crops it.

## Colours

| Token          | Dark      | Light     |
| -------------- | --------- | --------- |
| Background     | `#101624` | `#F3F5FA` |
| Ring (action)  | `#8FA2FF` | `#3D4FD6` |
| Dot (good)     | `#5DD3B0` | `#14876A` |
| Wordmark (ink) | `#E8ECF5` | `#121A2B` |

The wordmark is "konto" in Sora SemiBold (600), letter spacing -0.026 em, converted to outlines.
Sora is licensed under the SIL Open Font License 1.1.

## Geometry (100 × 100 box)

- Ring: centre (50, 50), radius 34, stroke 12, round caps, from 12 o'clock clockwise to 9 o'clock (270°).
- Dot: radius 6, centre (25.958, 25.958), at 225° in the middle of the gap.

## Startup animation

Total about 3.5 s, in three phases:

1. **System splash (static).** Android 12+ always shows a static icon on a plain background first.
   `expo-splash-screen` shows `png/splash-icon.png` on `#101624`. The first frame of the animated
   splash is identical to it, so the handoff is invisible.
2. **Mark motion, 2.8 s from the moment the animated splash takes over.**
   - 0.0–1.4 s: the ring spins one full turn (ease-in-out cubic). During the spin the arc shrinks
     from 270° to 150° and back (sine curve), the dot shrinks to 40% and back, with a small pop
     (+25%) between 1.24 and 1.64 s.
   - 1.1–2.1 s: the mark shrinks from 136 to 92 px (on a 540 px wide screen) and slides left
     (ease-in-out cubic) to make room for the wordmark.
   - 1.4–2.3 s: the wordmark appears, revealed left to right with a mask, sliding 18 px into place
     and fading in (ease-out cubic).
3. **Handoff to Home, 0.5 s.** The lockup scales to 112% and fades out while Home fades in and
   rises 24 px.

If the system "reduce motion" setting is on, skip phases 2 and 3 and go straight to Home.
