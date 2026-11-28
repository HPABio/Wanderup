# Writing guide for website content

This guide applies to all patient-facing copy on the new website (seed content and later edits in the CMS).

## Voice

- German, **Sie-Form**, warm and calm, like the dentist explaining something at the chair.
- Plain language first. Explain a technical term the first time it appears, in brackets or a short clause
  ("Endodontie, also die Behandlung im Zahninneren").
- Short sentences (aim for ≤ 20 words). One idea per paragraph. Paragraphs of 2–4 sentences.
- Active voice. Say what happens and what the patient feels or needs to do.
- The practice speaks as "wir". Name people when it helps ("Dr. Peter Hansen ist seit 2006 Spezialist für Endodontie").

## Legal guardrails (Heilmittelwerbegesetz, Berufsordnung Zahnärztekammer Schleswig-Holstein)

- **No superlatives or comparisons:** no "beste", "modernste", "einzigartig", "führend", no comparisons with other practices.
- **No promises of success:** no "garantiert", "schmerzfrei" as a promise, no success rates or percentages of healing,
  no "nahezu hundert Prozent". Use "in der Regel", "meist", "kann", "wir besprechen mit Ihnen".
- **No fear-mongering** and no exaggerated health claims.
- Prices: no concrete prices. Say that costs depend on the findings and that a written cost plan
  (Heil- und Kostenplan) is created beforehand.
- GKV/PKV statements must be cautious ("Die gesetzlichen Krankenkassen übernehmen diese Leistung in der Regel nicht").
- Keep facts that the original site states (devices, years, qualifications); do not invent new facts, devices,
  certifications or numbers.

## Formatting

- Headings in **sentence case** (German nouns stay capitalized): "Ablauf der Behandlung", not "ABLAUF DER BEHANDLUNG".
- Body uses `##` for sections and `###` for sub-sections only. Never `#` (the page title is rendered separately).
- No "Termin unter 04606 …" blocks, no opening-hours blocks, no phone numbers in body text: the layout shows
  booking and phone everywhere.
- Lists only for real lists (symptoms, steps, advantages). Numbered lists only for real sequences.
- Links: internal links as relative paths to the new routes, e.g. `[Dentales Mikroskop](/leistungen/mikroskop)`.
  Drop external links to Wikipedia; keep links to official bodies (KZBV, Zahnärztekammer) when useful.
- No emojis. No exclamation marks except in a direct quote.
- Use typographic quotes „…“ and the en dash – with spaces.

## Service file format

One Markdown file per service in `packages/content/seed/services/<slug>.md` with YAML frontmatter:

```yaml
---
slug: wurzelbehandlung            # URL: /leistungen/<slug>
title: Wurzelbehandlung           # H1
menuTitle: Wurzelbehandlung       # short label for menus/lists
category: erhalt                  # vorsorge | erhalt | ersatz | diagnostik
order: 2                          # order within the category
summary: >-                       # ≤ 160 characters, used on cards and as meta description
  …
intro: >-                         # lead paragraph under the H1, 2–3 sentences
  …
image: 2022_04_Zahnarzt-Wanderup-Flensburg-200-wurzelbehandlung-2.jpg   # filename in content/crawl/media
imageAlt: >-                      # describe what is visible, for screen readers
  …
bookingReason: schmerzen          # schmerzen | kontrolle | pzr | kinder | neu | zweitmeinung
related: [keimreduktion, mikroskop]   # 2–3 other service slugs
facts:                            # 2–4 short key facts shown in a side panel (only facts from the source)
  - label: Spezialisierung
    value: Dr. Peter Hansen, Spezialist für Endodontie seit 2006
faq:                              # 3–4 real patient questions with short answers (2–4 sentences)
  - q: Tut eine Wurzelbehandlung weh?
    a: …
legacyUrl: /wurzelbehandlung/     # URL on the old WordPress site (for redirects)
---

Body in Markdown …
```

Body length: roughly 250–500 words, rewritten from the original page text, keeping all substantive information.
