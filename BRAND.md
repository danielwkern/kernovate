# Kernovate Brand Book
**Version 1.0 · May 2026**
Kernovate Inc. · 501(c)(3) · EIN 41-2681068
107 Caroline St, Bloomington, IL 61701 · kernovate.com

---

## Introduction

Brand cohesion is not aesthetic. It is discipline. This document records every recurring design decision Kernovate has made, so vendors, freelancers, grant designers, and AI tools can generate work that looks like Kernovate without needing to ask.

Read it once. Hand the relevant section to whoever needs it. Update it centrally as the brand evolves — never by improvisation. The minute one person decides to "add their own flair," the system fragments.

Kernovate is civic infrastructure. We operate a mattress recovery operation, an emergency bed delivery service, and a workforce re-entry program. The brand reflects that — engineered, restrained, operational. Not lifestyle. Not charity-pleading. Infrastructure.

**What this book covers:**
Color system · Typography · Spacing & layout · Components · Iconography · Photography · Voice & tone · Motion · Anti-patterns

---

## 1. Color System

The palette has three jobs: build the surfaces, signal the actions, identify the programs. Lock each color to its role.

### Surface Depths

Three navy levels create visual stack without shadows or blur.

| Token | Hex | Use |
|---|---|---|
| Surface · Base | `#0A1628` | Page background |
| Surface · Card | `#112236` | Panels, telemetry, status areas |
| Surface · Elevated | `#1A2D45` | Hover, dropdowns, active states |

### Accent System — locked roles

**The most important rule in this entire book: bright gold belongs to the Donate button. Nowhere else.**

| Token | Hex | Use |
|---|---|---|
| Gold · Action | `#D4A845` | Donate button only — never headlines |
| Pale gold · Display | `#F5E6C4` | "REBUILD LIVES" headline word, wordmark |
| Earth tan · Human | `#C9A276` | Family stories, testimonials, warmth |

### Three-Program Identity

Lock these colors to their programs across every surface — web, print, signage, vehicle decals, grant decks, the warehouse. When the audience trains itself to read the color before the word, you've built free brand equity.

| Program | Color | Hex | Use |
|---|---|---|---|
| SPRINGS | Green | `#6FA34D` | Mattress recovery & material diversion |
| BEDS | Gold | `#D4A845` | Emergency bed delivery to families |
| WORKS | Blue | `#4A8BC9` | Workforce re-entry employment |

### Color Rules
- Bright gold (`#D4A845`) is reserved for the primary action only. Never used for headlines, body text, or decorative accents.
- Status indicators always pair color with a label or dot. Color alone fails for visitors who can't distinguish red and green.
- The three program colors carry across every surface — web, print, signage, decks. No exceptions.
- Earth tan (`#C9A276`) unlocks human/story moments without abandoning the operational palette.

---

## 2. Typography

Two fonts, three weights total. That's the entire system. The reason boutique design studios look intentional and most nonprofit sites look designed by committee is exactly this — restriction. Don't add a third Playfair weight. Don't enable italics. The minute you do, the system drifts.

### Two-Font Architecture

**Display font — Playfair Display**
Editorial display only. Hero headlines, section openers, stat numbers. Weight 500 only. Tracking −0.02em at large sizes. 22px floor.

**UI / Body font — DM Sans**
UI, body, navigation, labels, captions, error messages — everything functional. Weights 400 and 500. Tracking +0.14em on all-caps labels.

### Display Scale — Playfair

| Role | Size | Use |
|---|---|---|
| Display XL | 96px | Hero headlines — "Rethink waste. Rebuild lives." |
| Display L | 56px | Major section openers — "The Kernovate Continuum" |
| Display M | 32px | In-page subheadings — "How a mattress becomes a bed" |
| Stat | 56px | Telemetry numbers — paired with all-caps DM Sans labels |

### UI Scale — DM Sans

| Role | Spec | Use |
|---|---|---|
| Eyebrow | 11px / 500 / +0.14em | "BLOOMINGTON, ILLINOIS — CIVIC INFRASTRUCTURE" |
| Lead | 16px / 400 | Opening paragraph of a section |
| Body | 14px / 400 | Default body text |
| Nav label | 11px / 500 / +0.12em | Navigation items, button labels, status pills |

### Non-Negotiable Typography Rules
- Two weights only — DM Sans 400 + 500. Playfair 500 only.
- All-caps text always letterspaced 0.12–0.14em. Never tighter.
- Playfair only at 22px and up. Below that it loses character.
- No italics. Use weight or color contrast instead.
- Stat numbers → Playfair. Table or data numbers → DM Sans tabular.
- Line-height: 1.0 for display, 1.55 for body, 1.4 for tight UI labels.
- Mobile: display sizes scale to ~60% (XL 96→56, L 56→36, M 32→22). UI scale doesn't shrink.

---

## 3. Spacing & Layout

**The 8pt scale is the single highest-leverage rule in the rulebook.** The reason most nonprofit sites look amateur isn't bad taste — it's that every element has bespoke spacing (22px here, 38px there, "nudge 6px"). Lock the scale and a layout looks intentional even when individual elements are imperfect.

### Container & Layout

| Token | Value | Use |
|---|---|---|
| Page max-width | 1280px | Past this, the page centers with negative space |
| Reading width | 720px | Body paragraphs never extend past this (~75 chars max) |
| Gutter — mobile | 24px each side | < 640px |
| Gutter — desktop | 48px each side | 1024px+ |

### The 8pt Spacing Scale

Every spacing decision lands on this scale. No 17px. No 38px. No "just a little more."

| Token | Value | Use |
|---|---|---|
| `--space-xs` | 4px | Icon ↔ label inline gap |
| `--space-s` | 8px | Eyebrow → headline gap |
| `--space-m` | 16px | Default element gap |
| `--space-l` | 24px | Card internal padding |
| `--space-xl` | 32px | Between element groups |
| `--space-2xl` | 48px | Section internal padding (top + bottom) |
| `--space-3xl` | 96px | Between sections — desktop |
| `--space-4xl` | 128px | Hero ↔ first section, before footer |

Mobile reduces `3xl` and `4xl` by roughly one-third (96→64, 128→96).

### Vertical Rhythm

Every section breathes the same way. That's where cohesion lives.

- **Eyebrow → headline:** 8px
- **Headline → body:** 12–16px
- **Section internal padding:** 48px top + 48px bottom
- **Between sections:** 96px desktop / 64px mobile
- **Hero to first section:** 128px desktop / 96px mobile

---

## 4. Components

### Buttons

**HIERARCHY RULE: ONE primary button per viewport. Always. If two things compete for primary, one is secondary.**

| Tier | Class | Appearance | Use |
|---|---|---|---|
| 1 | `.btn-primary` / `.btn-donate` | Gold fill `#D4A845`, navy text | The one loud action — Donate is canonical |
| 2 | `.btn-secondary` | Outline ghost border, white text | "Schedule Pickup," "Refer a Family," supporting actions |
| 3 | `.btn-ghost` | Text + arrow →, no border | "Learn more" exits that don't compete |
| Admin | `.btn-destructive` | Red fill `#B91C1C`, white text | Delete, void, irreversible operations only |

Size modifiers: `.btn-sm` (admin tables, 10px) · `.btn-lg` (hero CTAs, 12px)

**Button label spec:** DM Sans 500 · uppercase · 0.14em tracking · 11px default
**Padding:** 10–12px vertical, 16–18px horizontal
**Border-radius:** 2px (sharp but not flush)

### Status Pills

Universal format: colored dot + label. Never color alone.

| Class | Color | Meaning |
|---|---|---|
| `.pill-operational` | SPRINGS green `#6FA34D`, pulsing | Live and running |
| `.pill-enrolling` | BEDS gold `#D4A845`, pulsing | Accepting intake |
| `.pill-works` | WORKS blue `#4A8BC9` | WORKS program state |
| `.pill-scheduled` | Muted gray | Pending future state |
| `.pill-review` | Earth tan `#C9A276`, pulsing | Awaiting decision / inspection |
| `.pill-blocked` | Red `#B91C1C`, fast pulse | Action required, blocker present |
| `.pill-void` | Dim gray | Cancelled, superseded |

### Cards

| Class | Surface | Use |
|---|---|---|
| `.card-default` | Surface · Card `#112236` | Standard content grouping |
| `.card-elevated` | Surface · Elevated `#1A2D45` | Live data, telemetry, status panels |
| `.card-program` + `data-program="springs/beds/works"` | Card + colored 2px top border | Program-tagged content |

Structure: always `.card-header` / `.card-body` / `.card-footer`. Never add padding to the card container itself.

### Form Inputs

| Class | Use |
|---|---|
| `.input-dark` | Input field on dark background — `#112236` fill, 15% white border |
| `.label-field` | Field label — DM Sans 500, 9–10px, uppercase, 0.14em tracking |
| `.field-error` | Inline error below input — same spec, red |

- Focus state: border lifts to full white opacity
- Error state: border turns `#B91C1C` + `.field-error` text below
- Border-radius: 2px (matches buttons)

---

## 5. Iconography

One icon family. One stroke weight. Everywhere.

**The most common brand-drift mistake is icon mixing** — a freelancer pulls a Heroicons glyph because their template uses it. Hand them this section and the URL.

### The Locked Family

| | |
|---|---|
| Family | Tabler Icons — outline only |
| Stroke weight | 1.5px |
| License | MIT (free for any use) |
| Source | tabler.io/icons |
| Total glyphs | 5,000+ |

### Size Scale

| Size | Use |
|---|---|
| 16px | Inline icons in body text or small UI |
| 20px | UI default — button icons, form icons |
| 24px | Card-level icons, status indicators |
| 32px | Feature icons in section openers |
| 48px | Hero spot icons — large illustrative moments |

### Working Set

`ti-heart` Donate / support · `ti-truck` Pickup / delivery · `ti-bed` BEDS program · `ti-recycle` SPRINGS program · `ti-users` WORKS program · `ti-map-pin` Location · `ti-calendar-event` Schedule · `ti-mail` Contact · `ti-file-text` Refer / form · `ti-arrow-right` Continue / next

### Icon Rules
- Outline only. No filled, duotone, or color-fill variants.
- Color inherits from surrounding text via `currentColor`. Never hardcoded.
- Gap to inline labels: 6px. Gap to block labels: 8px.
- If an icon needs a non-text color, it's a colored status dot — not a decorative icon.
- Never mix icon families. Tabler outline only, everywhere.

---

## 6. Photography

**A blurry iPhone photo of the real warehouse will always look more credible than a perfect stock photo of "people who could be at a warehouse."** Authenticity is the moat — protect it.

### Subjects

| ✓ Kernovate | ✗ Generic nonprofit |
|---|---|
| The work itself — hand deconstruction, sorting, baling | Stock photos of smiling diverse families |
| Materials in their recovered state — steel coils, foam, fiber | Posed handshakes, ribbon cuttings, big-check shots |
| Workers in motion, mid-task. Never posed. | Money-on-tables, calculator clichés |
| Delivery shots — truck loading, mattress arriving at a home | "People of all backgrounds working together" energy |
| The warehouse and operational spaces | Drone shots of nothing in particular |
| Recipients only with signed release | Faces of children in crisis — always excluded or blurred |

### Treatment & Composition

- **Lighting:** Natural light wherever possible. Warehouse fluorescents are fine — don't try to make them prettier than they are. Documentary, not advertising.
- **Composition:** Frame the work, not the worker's expression. Wide enough to show context. Tight enough to show texture.
- **Color treatment:** Keep colors honest. Subtle navy or warm-tan tint OK for hero overlays. No HDR, no heavy saturation, no Instagram presets.
- **Consent:** Anyone identifiable signs a release. Children in crisis never have visible faces. Recipient stories use first names only.

### Source Priority

1. **Your own phone** — A real photo of the actual work always beats stock. Always.
2. **Commissioned local photographer** — $500 half-day warehouse shoot pays back across years of grants, decks, and press. Highest-leverage single brand investment.
3. **Press partner photos** — Pantagraph, local TV — often free with credit when there's a story angle.
4. **Stock — material only, never people** — Texture shots (steel coil, foam sheet) from Unsplash. Never people. Never families.

---

## 7. Voice & Tone

Kernovate sounds like infrastructure because it is infrastructure. The voice traits below give every writer — staff, freelancer, AI tool — a clear filter when drafting copy.

**When in doubt: cross out every adjective and adverb in the draft. If the meaning is intact, you were close to Kernovate.**

### Four Voice Traits

**OPERATIONAL**
Uses systems language — intake, throughput, capacity, diversion. "Material recovery at 80% per unit" — not "Together we make a difference."

**DIRECT**
Verbs early. Short sentences. No throat-clearing. No adverbs. "We deliver beds in 72 hours" — not "We strive to provide timely delivery."

**SPECIFIC**
Names what's named. Numbers, agencies, dates, places. Generic words are red flags. "Continuum of Care agencies in McLean County" — not "community partners."

**RESTRAINED**
Empathy through precision, not adjectives. Trust the facts to land. "A family without a bed" — not "A devastatingly heartbreaking situation."

### Voice in Context

| Context | Example |
|---|---|
| Homepage sub-headline | "McLean County's integrated mattress recovery infrastructure. We divert waste, deliver beds, and employ people exiting incarceration, addiction, and homelessness." |
| Donation ask | "$45 covers one mattress, delivered. Your gift moves through our system in 72 hours." |
| Commercial email | "Melissa — confirming the seven-job Q3 schedule. Tonnage estimate attached; invoicing breakdown on page 2." |
| Error message | "Form not submitted. Check the highlighted fields." |
| Story moment | "A mother and two children moved into stable housing this week. The first thing they slept on was a mattress that, six months ago, sat on a Bloomington curb." |

### Side by Side

| ✓ Kernovate | ✗ Generic nonprofit |
|---|---|
| $45 covers one mattress, delivered. | Every dollar makes a powerful difference! |
| We deliver to families referred by Continuum of Care agencies. | We're so excited to help amazing families in need. |
| 582 beds delivered since 2024. | Hundreds of lives touched and counting. |
| Request a pickup. We'll be there within 5 business days. | Reach out anytime — we'd love to chat! |

The right-hand column isn't bad English. It's the voice every charity uses, which is why none of them are memorable.

### When to Flex Which Trait

| Context | Leading traits |
|---|---|
| Grants & commercial | Operational + Specific lead. Restrained throughout. |
| Donation pages | Direct + Specific lead. One sentence of Restrained empathy at end. |
| Agency / family communication | Direct + Specific. Drop the operational jargon. |
| Press releases | Specific + Operational. Zero promotional language. |
| Social media | Direct above all. Specific where possible. |
| Error & utility messages | Direct, direct, direct. Two sentences max. |

---

## 8. Motion

Motion communicates state change. It doesn't perform. If a visitor notices the animation as animation, the animation failed. Minimal, fast, predictable.

### Motion Specs

| | |
|---|---|
| Durations | 150ms (micro: hover, focus) · 250ms (UI transitions) · 400ms (page entrances) |
| Easing | `ease-out` for entrances · `ease-in` for exits · `ease-in-out` for two-way state changes |
| Hover | Opacity to 0.85 OR border opacity lifts to full. Never scale-up. Never color-flip outside the palette. |
| Loading | Pulse only — opacity 0.4 ↔ 1.0 over 1.4s. No chrome spinners. No shimmer competing for attention. |
| Telemetry | Numbers count up over 1.2s on first viewport entry. Once. Never loop. |

### Prohibited
Bouncing · spinning logos · parallax · scroll-jacking · autoplay video with sound · animated gradients

---

## 9. Anti-Patterns

*Print this section. Tape it next to your desk. The first thing every new design decision gets checked against is this list. Brand cohesion isn't taste — it's discipline.*

| Category | Never ship this |
|---|---|
| Layout | More than one primary (gold) button per viewport |
| Layout | Any measurement off the 8pt scale (4, 8, 16, 24, 32, 48, 96, 128) |
| Type | A third Playfair weight, italics anywhere, or Playfair under 22px |
| Type | All-caps text with default tracking — always letterspaced 0.12–0.14em |
| Color | Gold used for anything other than the primary action |
| Color | Color alone signaling status — always paired with a dot or label |
| Icons | Mixing icon families. Filled or duotone variants. Hardcoded icon colors. |
| Photo | Stock photos of "diverse families." Posed handshakes. Children's faces in crisis stories. |
| Copy | Adjective-heavy nonprofit voice — "amazing," "wonderful," "incredible," "passionate" |
| Copy | Exclamation marks anywhere on the public site |
| Copy | Long public donor lists ("Thanks to our 200 amazing supporters…") |
| Motion | Bouncing, spinning, parallax, scroll-jacking, autoplay video with sound |
| Brand | Tagline that re-explains the program name (e.g. "WORKS — Workforce Pathways") |
| Brand | Letting a vendor "add their own flair." Hand them this rulebook. Brand drift starts here. |

---

## Quick Reference

**The ten rules to remember if you forget everything else in this book.**

1. Gold (`#D4A845`) is the Donate button. Nowhere else.
2. Two fonts only: Playfair Display (display) + DM Sans (UI/body). Three weights total.
3. Every measurement lands on the 8pt scale: 4, 8, 16, 24, 32, 48, 96, 128.
4. One primary button per viewport.
5. Three program colors are locked: SPRINGS green, BEDS gold, WORKS blue.
6. Tabler outline icons only. 1.5px stroke. Color inherits.
7. Real photos beat stock photos. Always. Especially stock photos of families.
8. No exclamation marks. No adjective-heavy nonprofit voice.
9. Motion communicates state change, not personality. Never bouncing, spinning, parallax.
10. Hand this book to anyone making something for Kernovate. Brand cohesion is discipline.

---

**PENDING V2**
Logo & lockup guidance — clearances, sizing, color treatments, and don'ts. Add when the wordmark and recycling-symbol mark are finalized.

---

*Kernovate Brand Book · v1.0 · May 2026*
