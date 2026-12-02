# Paapi — Image generation brief (Magnific)

Placeholders in the site are marked `IMG-xx`. Generate each, drop it in `assets/`, and swap the placeholder `<div class="ph">` for an `<img>`.

**Status (2026-12-01):** IMG-01 to IMG-04 generated with Magnific (Nano Banana 2.1, the five shop tins as references) and wired into the page. Hero is a single open Orange Ogre tin (exploded view, one lid) as an 8s seamless looping MP4 (`hero-orange.mp4`, poster `hero-orange.jpg`). Backdrop flattened to the page colour #15100c; the loop is an eased forward-and-back of the clean first 1.8s of a Seedance 2.5 clip. Paused for reduced-motion users. Known gap: in `og.jpg` the tins stand on end, so the label art is turned 90°.

## Shared style (append to every prompt)

> Vintage Indian matchbox / tin-label aesthetic, warm golden-hour light, rich saturated hot pink, crimson, orange, mustard yellow and leaf green, aged cream paper texture, subtle grain, moody dark surroundings, editorial product photography, shallow depth of field. No text, no logos, no people's faces.

**Reference image:** use any tin from `/Approved` as img1 so the tin design is kept exactly. Prompt prefix when a tin appears: *"In img1, do not change any elements of the tin or its label."*

**Never show:** smoking, leaves being consumed, minors, medical claims, alcohol.

---

## IMG-01 — Lifestyle band (used, below the shop grid)
- **File:** `assets/lifestyle-band.jpg`
- **Size:** 2520 × 1080 (21:9). Mobile crops to 4:3 centre, so keep the subject centred.
- **Prompt:** Five Paapi tins (pink, red, orange, yellow, green) arranged in a loose fan on a dark carved-wood table, marigold petals and a brass bowl scattered around, a few translucent gummies spilling from an open tin, warm late-afternoon light through a jaali screen casting patterned shadows.

## IMG-02 — Hero group shot (used, hero right side)
- **File:** `assets/hero-group.png` (transparent background preferred; the page is dark)
- **Size:** 1800 × 1800
- **Prompt:** All five Paapi tins (pink, red, orange, yellow, green) tumbling mid-air in a playful scattered pile, each at a different tilt, a few gummies flying out, isolated cut-out on transparent background, punchy hard light, pop-art energy.

## IMG-03 — Gummy close-ups per flavour (optional, card hover state)
- **Files:** `assets/products/<flavour-id>-open.jpg` (bloody-berry, rose-reaper, orange-ogre, mango-malice, sinful-sour)
- **Size:** 1200 × 1200
- **Prompt:** Macro shot of a handful of translucent sugar-dusted gummies in [flavour colour] beside an open [flavour] tin, cream linen, warm side light.

## IMG-04 — Social share / OG image (optional)
- **File:** `assets/og.jpg`
- **Size:** 1200 × 630
- **Prompt:** All five tins in a straight row on a dark wood shelf, hot pink backdrop wall, flat front-on light. Leave the left third empty for the logo to be added later.
