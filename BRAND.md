# Kernovate Brand Rulebook
**One source of truth for every touchpoint — web, print, signage, grant decks, vehicle wraps.**

---

## 1. Color System

| Token | Hex | Use |
|---|---|---|
| `--navy-deep` | `#040f18` | Hero backgrounds, card surfaces |
| `--navy-page` | `#071826` | Page background, elevated cards |
| `--green` | `#2F6B45` | SPRINGS program, primary CTAs, operational status |
| `--blue` | `#1E6FA8` | WORKS program accents |
| `--gold` | `#C6A64F` | BEDS program accents, DONATE button, enrolling status |
| `--pale-gold` | `#F5E6C4` | Wordmark, display headlines ("REBUILD LIVES") |
| `--white-100` | `rgba(255,255,255,1.0)` | Headings, dominant labels |
| `--white-68` | `rgba(255,255,255,0.68)` | Body copy |
| `--white-50` | `rgba(255,255,255,0.50)` | Supporting text |
| `--white-38` | `rgba(255,255,255,0.38)` | Metadata, mono labels |
| `--white-25` | `rgba(255,255,255,0.25)` | EINs, timestamps, ghost text |

**Rules:**
- Green is a status signal first, a brand color second. Don't use it decoratively.
- Gold is reserved for DONATE and BEDS. One gold button per page. If two things compete for gold, neither gets it.
- Never use `#2F6F4E` — that's the wrong green. The correct value is `#2F6B45`.

---

## 2. Typography

| Role | Font | Weight | Size | Case |
|---|---|---|---|---|
| Display headlines | Playfair Display | Black 900 | 48–96px | UPPERCASE |
| Section headings | Playfair Display | Bold 700 | 28–40px | UPPERCASE |
| Body copy | DM Sans | Regular 400 | 16px | Sentence |
| UI labels / CTAs | DM Sans | ExtraBold 800 | 12px | UPPERCASE, +0.12em tracking |
| Metadata / mono | System mono (Fira Code) | Bold 700 | 11–12px | UPPERCASE, +0.12em tracking |
| Wordmark | Roboto | Black 900 | Nav: 24px | UPPERCASE, +0.18em tracking |

**Rules:**
- One display font (Playfair) per page. Do not use it for UI buttons or labels.
- Mono is for data and metadata only — confirmation numbers, status labels, EINs, timestamps.
- Minimum visible type size: 12px. Nothing smaller appears in production.
- Line height: body = 1.65, headings = 1.05.

---

## 3. Spacing — The 8pt Scale

**Rule: every spacing value in the UI is a multiple of 8px. No exceptions.**

| Token | Value | Use |
|---|---|---|
| `--space-micro` | 4px | Icon gaps, badge padding, divider offsets |
| `--space-xs` | 8px | Tight inline gaps, pill internal padding |
| `--space-sm` | 16px | Card padding, form field gaps |
| `--space-md` | 24px | Section sub-element gaps, list rhythm |
| `--space-base` | 32px | Default component padding, grid gutters |
| `--space-lg` | 40px | Card-to-card gaps, panel breathing room |
| `--space-xl` | 48px | Section-internal whitespace |
| `--space-2xl` | 64px | Section py — mobile |
| `--space-3xl` | 80px | Section py — tablet |
| `--space-4xl` | 96px | Hero py — mobile |
| `--space-5xl` | 128px | Section py — desktop |

The reason nonprofit sites look amateur is not bad taste — it's that every element has bespoke spacing (22px here, 38px there, "nudge it 6px"). Lock the scale. A layout built entirely on the 8pt grid will look intentional even if individual elements are imperfect.

---

## 4. Layout

| Token | Value | Use |
|---|---|---|
| `--layout-content` | 768px | Single-column prose, grant text |
| `--layout-wide` | 1024px | Two-column feature sections |
| `--layout-full` | 1280px | Site standard (max-w-7xl) |
| Gutter — mobile | 16px | `< 640px` |
| Gutter — tablet | 24px | `640–1024px` |
| Gutter — desktop | 32px | `1024px+` |

**Section rhythm:** Every `<section>` uses `.section-py` (64/80/128px). Never write arbitrary `py-` values on sections.

---

## 5. Components

### Buttons — Hierarchy
**RULE: One primary button per viewport. If two things compete for primary, one is secondary.**

| Class | Appearance | Use |
|---|---|---|
| `.btn-primary` | Green fill, white text | The dominant action on the page |
| `.btn-donate` | Gold fill, navy text | Donation CTAs **only** — never reuse for other purposes |
| `.btn-secondary` | Ghost border, white text | Supporting / parallel actions |
| `.btn-ghost` | Text + arrow, no border | Tertiary navigations, inline links |
| `.btn-destructive` | Red fill, white text | Admin: delete, void, irreversible ops only |

Size modifiers: `.btn-sm` (admin tables) · `.btn-lg` (hero CTAs)
**No border-radius on any button.** Sharp geometry is a brand rule.

### Status Pills
Only used for system state signals. Never repurpose as content tags.

| Class | Color | Meaning |
|---|---|---|
| `.pill-operational` | Green, pulsing | Live and running |
| `.pill-enrolling` | Gold, pulsing | Accepting intake / launching |
| `.pill-works-blue` | Blue | WORKS program state |
| `.pill-pending` | Amber, pulsing | Awaiting action |
| `.pill-paid` | Green | Invoice confirmed |
| `.pill-void` | Dim gray | Cancelled / superseded |
| `.pill-inactive` | Dim gray | Suspended |

### Cards
Three surfaces for two background tiers:
- `.card-surface` — on page background (`#071826`)
- `.card-elevated` — on hero/dark panels (`#040f18`)
- `.card-metric` — big number + label display

Always use `.card-header` / `.card-body` / `.card-footer` structure. Never add padding directly to the card container.

### Form Inputs
- `.input-dark` — dark-page input (transparent fill, white text)
- `.label-field` — mono uppercase label above input
- `.field-error` — mono red error message below input
- Focus ring: brand green `#2F6B45`. No default browser blue.
- No border-radius. Sharp geometry.

---

## 6. Logo & Lockup

**Mark:** Circular mattress segments icon (`/favicon.png`)
**Wordmark:** KERNOVATE · Roboto Black · UPPERCASE · `#F5E6C4` (pale gold) · tracking +0.18em

**Lockup rules:**
- Always mark left, wordmark right. Never stacked in the nav.
- Minimum mark size: 40×40px on screen · 12mm on print
- Clear space: equal to the mark's height on all four sides
- On dark backgrounds: pale gold wordmark (`#F5E6C4`)
- On light backgrounds (grant decks, letterhead): navy wordmark (`#071826`)
- Never stretch, rotate, recolor, or add drop shadows to the mark
- Never place the wordmark in a color other than pale gold (dark bg) or navy (light bg)

**Don'ts:**
- ❌ Green wordmark
- ❌ White wordmark on white background
- ❌ Mark without wordmark on first appearance in any document
- ❌ Wordmark in Playfair Display or DM Sans — Roboto Black only

---

## 7. Voice & Tone

### What Kernovate sounds like

**Industrial. Operational. Specific.**

Kernovate is civic infrastructure, not a charity. The writing reflects that. It sounds like a technical brief, not a donation plea.

| Kernovate sounds like | Kernovate does not sound like |
|---|---|
| "90% material recovery rate" | "We're making a real difference" |
| "48-hour delivery window" | "Helping families in need" |
| "No family turned away." | "Your generosity changes lives!" |
| "Launched Q2 2026" | "Coming soon — stay tuned!" |
| "501(c)(3) · EIN 41-2681068" | "We're a proud nonprofit" |
| "Stable employment for individuals transitioning from incarceration" | "Second chances for those who deserve it" |

### The Five Voice Traits

**1. Operational, not inspirational**
Write like an operations manual, not a fundraising letter. Describe what the system does, what it produces, what it costs, what it takes. The mission is embedded in the facts.

**2. Specific, not vague**
Numbers beat adjectives every time. "35,000 lbs diverted" beats "significant environmental impact." If you can't put a number on it, interrogate whether the claim is real.

**3. Direct, not urgent**
Never manufacture urgency. No countdown timers, no "act now before it's too late." Kernovate's urgency is structural — families need beds, landfills are filling — the facts do the work.

**4. Warm without softening**
The work serves people in real crisis. That matters. But sentimentalizing the people served — "families just like yours," "they had nothing" — strips their dignity. State the situation plainly.

**5. Institutional, not corporate**
Write with the gravity of a city utility or a county health department. Not the breathlessness of a startup. Not the vagueness of a corporate CSR deck.

### The Adjective Test
Cross out every adjective and adverb in the draft.
- If the meaning is still intact → you were writing like Kernovate.
- If the meaning broke → the word was doing real work, keep it.
- If the sentence got stronger without the word → the word was decorative noise.

### Headlines
- ALL CAPS for display headlines on dark backgrounds
- Sentence case for body copy, admin UI, form labels
- No question marks in headlines — Kernovate doesn't ask, it states
- No exclamation points — ever
- No ellipses to create suspense ("What happens next...")

### Approved phrasing
| Context | Write this | Not this |
|---|---|---|
| CTA | "Schedule Pickup" | "Book Your Pickup Today!" |
| Status | "Operational" | "Up and Running ✓" |
| Program desc | "Material recovery that diverts mattresses from landfill" | "Giving mattresses a second life" |
| Error message | "Pickup not available for this address." | "Oops! We couldn't find that location." |
| Success message | "Pickup confirmed. Confirmation: KRN-XXXX" | "Woohoo! You're all set 🎉" |
| Empty state | "No referrals submitted yet." | "Nothing here yet — check back soon!" |

---

## 8. Anti-Patterns
*The page that prevents brand drift. Hand this to every vendor.*

### Visual
- ❌ Rounded corners on buttons, cards, or nav items — sharp geometry only
- ❌ Drop shadows on the logo or wordmark
- ❌ Glassmorphism — no `backdrop-blur` on primary content surfaces
- ❌ Gradients as hero backgrounds — flat dark surface + grid texture only
- ❌ Two primary (green fill) buttons on the same screen
- ❌ Gold used for anything other than DONATE and BEDS accents
- ❌ Green used as a generic decorative color — it's a status signal
- ❌ Any typeface other than Playfair Display, DM Sans, Roboto, or system mono
- ❌ `#2F6F4E` — wrong green (one digit off). Correct: `#2F6B45`
- ❌ Spacing values that aren't multiples of 8px

### Copy
- ❌ Exclamation points
- ❌ "Making a difference" / "Changing lives" / "Transforming communities"
- ❌ Emoji in any official communication (web, email, grant, signage)
- ❌ "We believe..." — state facts, not beliefs
- ❌ Passive voice in headlines: "Beds are delivered" → "We deliver beds"
- ❌ Describing program participants as victims: "vulnerable individuals," "the less fortunate"
- ❌ Urgency theater: "Limited spots available!" / "Apply before it's too late"

---

*This document is the single source of truth for Kernovate's brand.*
*Last updated: May 2026*
