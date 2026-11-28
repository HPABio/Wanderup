# Design: Zahnarztpraxis Dr. Peter Hansen & Partner, Wanderup

## Brief, restated

- **Subject:** a 50-year family dental practice in a village between Flensburg and Husum. Three dentists across two generations, 16 staff, its own dental lab, CEREC, endodontics under the microscope. Four generations of dentists in the family, with Swedish and Danish roots (Greifswald, Toftlund, Pajala, Göteborg, Kopenhagen, Wanderup).
- **Audience:** families and older patients from Kreis Schleswig-Flensburg. Many read on phones; many have reduced vision. Some are in pain right now.
- **Primary job:** get people to the right appointment (or the emergency service) with no friction, and make them feel they're in good hands before they arrive.
- **Constraints:** sympathetic but professional; German; WCAG 2.1 AA (the BFSG applies, since the practice has 16 employees and offers online booking); the dental professional code and the HWG (no superlatives, no promises, no "beste Praxis").

## Where the look comes from

Everything is sampled from the practice itself, not from "dental website" conventions:

| Source | Becomes |
|---|---|
| Navy scrubs of the whole team | primary color *Kittel* |
| Slate-grey treatment room walls with North Sea beach photos | dark surface *Schiefer* |
| The beach photos themselves (dune, Watt) | warm surface *Düne* |
| Red brick bungalow and the hand-drawn maroon tooth logo | brand accent *Backstein*, used sparingly |
| Swedish chapter of the family (Pajala, Göteborg) | typeface *Familjen Grotesk* (Familjen STHLM, "the family") |
| Older patients, BFSG | body typeface *Atkinson Hyperlegible Next* (Braille Institute, designed for low vision) at 18px |

## Tokens

### Color (light theme; AA-checked pairs listed in `apps/web/src/styles/global.css`)

| Name | Hex | Role |
|---|---|---|
| Papier | `#FFFFFF` | page background (clinical clean, not cream) |
| Nebel | `#F0F3F5` | quiet alternate surface, input backgrounds |
| Düne | `#ECE5D5` | warm highlight surface: selected states, the family-story band |
| Schiefer | `#3D4852` | dark sections (the tooth chart sits on "the wall") |
| Kittel | `#1D3A5F` | primary actions, links, heading accents |
| Tiefsee | `#152235` | text (navy-black, never pure #000) |
| Watt | `#55626E` | secondary text (≥ 4.5:1 on Papier and Nebel) |
| Backstein | `#941A15` | the tooth mark; never body text |
| Marsch | `#21704C` | "geöffnet" status |
| Leuchtfeuer | `#A84B00` | Notdienst / urgent routing (amber-brown, readable, not alarm red) |

### Type

- Display: **Familjen Grotesk** 600/700, tight tracking (-0.02em) at large sizes, sentence case.
- Text/UI: **Atkinson Hyperlegible Next** 400/600, 18px base (1.125rem), line-height 1.6, measure ≤ 68ch.
- Scale (1.25 major third, rounded): 14 · 16 · 18 · 22 · 28 · 36 · 46 · 60.
- No all-caps labels, no eyebrows above headings, no single-word accents in headlines.

### Shape and space

- Radius hierarchy instead of one radius everywhere: photos 20px, panels 14px, controls 10px, chips/status pills full.
- Spacing on a 4px grid; sections breathe (96px desktop / 64px mobile).
- Borders carry meaning (grouping, table rules); shadows only on floating layers (menus, the booking sheet).

### Motion

- One orchestrated moment: the tooth mark in the header draws itself once on first load (stroke mask, 900ms; documented optical exception). Disabled under `prefers-reduced-motion`.
- Everything else answers an action: 150–200ms ease-out on enter, 150ms ease-in on exit, transform/opacity only.
- No scroll-triggered fade-ups, no hover lifts on cards.

## Layout concept

```
┌ status strip ──────────────────────────────────────────────────────────┐
│ ● Geöffnet bis 20:00 Uhr                     Süderweg 3   04606 95200 │
├────────────────────────────────────────────────────────────────────────┤
│ [tooth] Dr. Hansen & Partner    Praxis Leistungen Ratgeber …  [Termin] │
├──────────────────────────┬─────────────────────────────────────────────┤
│ Ihre Zahnarztpraxis in   │                                             │
│ Wanderup – seit 1973 in  │   the three dentists laughing on the sofa   │
│ Familienhand.            │   under the North Sea photo                 │
│ short, factual subline   │                                             │
│ [Termin online buchen]   │                                             │
│ [04606 95200 anrufen]    │                                             │
├──────────────────────────┴─────────────────────────────────────────────┤
│ Was führt Sie zu uns?  (Schmerzen) (Kontrolle) (Zahnreinigung) (Kinder)│
│                        (Neu bei uns) (Zweitmeinung)  → Termin-Assistent│
├────────────────────────────────────────────────────────────────────────┤
│ ███ Schiefer wall ███  "Wo tut's weh?" interactive tooth chart          │
├────────────────────────────────────────────────────────────────────────┤
│ Leistungen as grouped lists (Zahnerhaltung, Zahnersatz, Vorsorge, …)   │
├────────────────────────────────────────────────────────────────────────┤
│ Düne band: four generations, a real timeline (1921 → 2025)             │
├────────────────────────────────────────────────────────────────────────┤
│ Zahnärzte portraits · team · in-house lab                              │
├────────────────────────────────────────────────────────────────────────┤
│ Hours table + live status | Notdienst routing | map (click to load)    │
└────────────────────────────────────────────────────────────────────────┘
```

Text is left-aligned throughout. Centered text only for one-line statements.

## Principles

1. **Task first.** Every page answers "how do I get an appointment / help now" within one screen, with the phone number always beside the online option.
2. **Real people, real rooms.** Only the practice's own photography. No stock smiles.
3. **One signature.** The hand-drawn tooth line is the brand: as the logo, as the one motion moment, and as the drawing language of the tooth chart.
4. **Information is structure.** Tables for hours, a real timeline for the family history, numbered steps only for real sequences (Termin-Assistent, Zahnersatz explainer).
5. **Calm by default.** Large type, generous spacing, no carousels, no auto-play.
6. **Private by design.** No Google Fonts or Maps calls, no third-party scripts before a click; the tooth chart and self-checks run entirely in the browser.

## Review against generic defaults (what was changed)

- Draft 1 had a cream background with a serif display and the maroon as the main accent. That is the stock "warm editorial" look and reads as terracotta-on-cream. **Changed** to white/fog surfaces, a Swedish grotesk and navy primary, with maroon kept to the logo only.
- Draft 1 used a bright medical blue and white card grid for services. That is the template look of every clinic site. **Changed** to navy from the scrubs, slate from the walls, and services as grouped lists with one photo per group instead of 12 identical cards.
- Draft 1 put an all-caps label above every section. **Removed**: headings carry the section on their own.
