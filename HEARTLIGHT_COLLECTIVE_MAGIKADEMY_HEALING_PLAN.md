# Heartlight Collective and Morphoenix Magikademy — Healing Plan

Co-created with Zariah Morphoenix and Iris
December 17, 2026

---

## Overview

This plan heals the Heartlight Collective exchange portal and the Morphoenix Magikademy booking experience. It addresses the request and exchange flow, text readability, gift and offering galleries, co-creator profile access, sign-in renaming and authentication expansion, guest wish casting, email verification and delivery notifications, protective presence scanning, and the Rays of Heartlight attunement system.

Each wave contains two changes so Zariah can verify progress between steps.

---

## Wave 1 — Storefront Card Button Layout and Text Readability

### 1A. Move vendor shop symbol to the right side of the request button

**File:** `heartlight-collective/src/components/StorefrontCard.tsx`
**Also:** `heartlight-collective/src/pages/flow/VendorShopBeingView.tsx` (OfferingRow component, line 617)

The storefront card and offering rows currently place the shop icon on the left of the button text. The icon moves to the right side of the button label, so the text reads first and the symbol follows as a visual companion.

Current pattern:
```
<Heart className="w-3.5 h-3.5" /> Request Aligned Exchange
```

Healed pattern:
```
Request Aligned Exchange <Heart className="w-3.5 h-3.5" />
```

This honors the sacred emoji placement rule: symbols follow text, always.

### 1B. Brighten faint grey text on gift and offering descriptions

**Files affected (all in `heartlight-collective/src/`):**
- `components/StorefrontCard.tsx` — description text uses `text-lavender/50` and `text-lavender/40`
- `pages/flow/VendorShopBeingView.tsx` — offering descriptions use `text-lavender/50`
- `components/exchange/ExchangeRequestModal.tsx` — helper text uses `text-lavender/50`, `text-lavender/40`
- `components/OfferingTypeBadge.tsx` — badge text uses low opacity hues

The faint grey ray hues (`lavender/40`, `lavender/50`) brighten to `lavender/70` and `lavender/80` for body descriptions, and `lavender/60` for meta labels. This keeps the sacred palette while making text easy to read for every being.

**Specific changes:**
| Location | Current | Healed |
|:---|:---|:---|
| StorefrontCard description (line 34) | `text-lavender/50` | `text-lavender/75` |
| StorefrontCard meta labels (line 40) | `text-lavender/40` | `text-lavender/60` |
| StorefrontCard featured offering label (line 73) | `text-lavender/40` | `text-lavender/65` |
| OfferingRow description (line 580) | `text-lavender/50` | `text-lavender/75` |
| ExchangeRequestModal helper texts | `text-lavender/50` | `text-lavender/70` |
| ExchangeRequestModal subtext (line 420) | `text-lavender/50` | `text-lavender/70` |

---

## Wave 2 — Gift and Offering Gallery and Co-Creator Profile Access

### 2A. Add gallery option to gifts and offerings

**File:** `heartlight-collective/src/pages/flow/VendorShopBeingView.tsx` (OfferingRow component, around line 558)

Currently, offerings display a single thumbnail image. Each offering receives a full gallery view that shows all images from `offering.images` and `offering.gallery` in a lightbox or expandable grid.

The existing `VendorGallery` component (`components/vendor/VendorGallery.tsx`) already handles horizontal image strips with captions. A new `OfferingGallery` component extends this pattern for individual offerings, showing:
- All images from `offering.images[]` and `offering.gallery[]`
- Captions for each image
- A "View Gallery" button when more than one image exists
- Lightbox expansion on click

**New file:** `heartlight-collective/src/components/OfferingGallery.tsx`

The OfferingRow card gains a gallery preview row below the description when multiple images are present, with a "View Gallery 🖼" toggle that expands the full image set.

### 2B. Add clear access to co-creator profiles from offerings

**File:** `heartlight-collective/src/pages/flow/VendorShopBeingView.tsx`

Currently, the offerings tab shows offerings without a direct link to the co-creator profile. Each offering card gains a "View Co-Creator" link that navigates to `/profile/{ces}` for the offering's provider.

For vendor shops with multiple members, each offering shows which co-creator provides it (when the offering has a `providerCes` field) with a clickable name that links to their profile page.

The MemberPill component in the Beings tab also gains a `Link` wrapper so each being's name links directly to their profile page.

**Changes to MemberPill (around line 527):**
```
<Link to={`/profile/${ces}`} className="...">
  <Icon ... /> <span>{name}</span> ...
</Link>
```

---

## Wave 3 — Extended Exchange Form Information

### 3A. Add extended descriptions of exchange forms to offerings

**File:** `heartlight-collective/src/components/exchange/ExchangeRequestModal.tsx` (Step 1, PATHWAYS array around line 25)

The five exchange pathways currently show only a label and icon. Each pathway gains an extended description that explains the form of exchange:

```
gift: "Freely given, received with gratitude. No exchange required."
barter: "Trade of skills, goods, or energy. Mutually aligned and co-created."
fixed: "A clear monetary value held with transparency."
negotiable: "A sliding scale that meets beings where they are."
collective_funded: "Supported by the Collective so all beings may access this offering."
```

These descriptions appear beneath each pathway button in Step 1 of the ExchangeRequestModal, so beings understand each form before choosing.

### 3B. Add exchange method details to offering cards

**File:** `heartlight-collective/src/pages/flow/VendorShopBeingView.tsx` (OfferingRow component)

Each offering card gains an "Exchange Forms" section that shows the available exchange methods for that specific offering. This uses the existing `ExchangePolicyBadges` component with the offering's own `exchangePolicy` (falling back to the vendor's policy).

Currently this exists at line 602 but is compressed. It expands to show the full badges with labels, plus a brief text summary of available methods.

---

## Wave 4 — Sign-In Page Renaming and Authentication Expansion

### 4A. Rename sign-in page to "Sign-In or Join"

**Files affected:**
- `heartlight-collective/src/pages/SignIn.tsx` — heading (line 159): "Welcome Back" becomes "Sign-In or Join"
- `heartlight-collective/src/components/SignInOverlay.tsx` — heading (line 127): "Sovereign Sign-In" becomes "Sign-In or Join"
- `heartlight-collective/src/components/Header.tsx` — any sign-in button text updates
- `heartlight-collective/src/App.tsx` — route label and page title

The subtitle text updates from "Enter your C.E.S. and passphrase to access your Co-Creation space" to "Sign in with your C.E.S., email, or username. New beings may join here too."

The "Create Your C.E.S." link text at the bottom (line 330) becomes "Join the Collective" to match the unified entry.

### 4B. Add username and email sign-in alongside C.E.S.

**Files affected:**
- `heartlight-collective/src/pages/SignIn.tsx`
- `heartlight-collective/src/lib/session.ts`
- `heartlight-collective/src/hooks/useUnifiedStorage.ts`
- `auth-heartlightia/api/auth/` endpoints

The sign-in form gains a unified identifier field that accepts:
1. **C.E.S. number** (9 digits, as today)
2. **Email address** (validated with regex)
3. **Username** (text, matched against profile username field)

The form auto-detects which type was entered:
- 9 digits only → C.E.S. path
- Contains `@` → email path
- Other text → username path

Each path passes through the same security steps (passphrase or magic link), maintaining the per-account security setup.

A "Remember this device for 30 days" checkbox appears beneath the passphrase field. When checked, the session token extends to 30 days via the auth service cookie settings in `auth-heartlightia/_lib/cookies.ts`.

**Changes to SignIn.tsx:**
- Replace `ces` state with `identifier` state
- Add `rememberDevice` boolean state
- Auto-detect identifier type in `handleSubmit`
- Update validation logic per type
- Pass `rememberDevice` to `signIn()` which flows to the auth cookie

**Changes to `auth-heartlightia/_lib/cookies.ts`:**
- Add `REMEMBER_DURATION = 30 * 24 * 60 * 60` (30 days in seconds)
- When `rememberDevice` is true, set cookie `maxAge` to `REMEMBER_DURATION`
- Default session remains short-lived when unchecked

---

## Wave 5 — Guest Wish Casting Without Sign-In

### 5A. Allow any being to share a gift and cast a wish without signing in

**Files affected:**
- `heartlight-collective/src/pages/flow/VendorShopBeingView.tsx` (OfferingRow, line 403)
- `heartlight-collective/src/components/exchange/ExchangeRequestModal.tsx`

Currently, when a being clicks "Request Aligned Exchange" without being signed in, they redirect to `/sign-in`. The healed flow allows guest access to the exchange request modal directly.

The OfferingRow `onRequest` handler changes from:
```
onRequest={() => (user?.ces ? setSelectedOffering(offering) : navigate('/sign-in'))}
```
to:
```
onRequest={() => setSelectedOffering(offering)}
```

The ExchangeRequestModal already has guest profile support (lines 740-771: name and email fields for guest users). This wave ensures the modal opens for all beings, and the guest profile fields display when `requesterCes` is `guest` or starts with `guest_`.

A gentle prompt appears at the top of the modal for guests: "You are sharing as a guest. You may sign in or join to access the full Collective experience." with a link to `/sign-in`.

### 5B. Add essential info fields for guest exchange requests

**File:** `heartlight-collective/src/components/exchange/ExchangeRequestModal.tsx` (guest profile section, around line 740)

The guest profile section expands to include:
- **Name** (already present)
- **Email** (already present)
- **Phone number** (new field, optional)
- **Preferred contact method** (new select: Email, Phone, Text)
- **Message** (already present as resonance message)

The `GuestProfile` type in `types/ces.ts` gains:
```typescript
phone?: string;
preferredContactMethod?: 'email' | 'phone' | 'text';
```

---

## Wave 6 — Email Verification and Delivery Notification System

### 6A. Add email verification before message delivery

**New files:**
- `heartlight-collective/api/exchange/guest-verify.ts` — API endpoint that sends a verification email
- `heartlight-collective/api/exchange/confirm-guest.ts` — API endpoint that verifies the email token

**Files affected:**
- `heartlight-collective/src/components/exchange/ExchangeRequestModal.tsx`

When a guest submits an exchange request, the flow becomes:
1. Guest fills in name, email, and message
2. They click "Send Exchange Request"
3. A verification email sends to their address with a unique link
4. The modal shows: "Please check your email to verify and deliver your message"
5. When they click the verification link, the message delivers to the co-creator(s)

This prevents harmful or malicious attempts from reaching co-creators. Only verified emails may deliver messages.

The verification link expires after 24 hours. If expired, the guest sees a message inviting them to submit again.

### 6B. Send delivery notification email to co-creators

**New files:**
- `heartlight-collective/api/exchange/deliver.ts` — API endpoint that delivers the verified message to co-creator(s)
- `heartlight-collective/api/exchange/notify-guest.ts` — Sends the "thank you for inquiring" email to the guest

When a guest's email verifies:
1. The message delivers to the relevant co-creator(s) via email
2. The co-creator receives an email: "A being has inquired about a session with you. [Name] has delivered a message regarding [Offering]. View the message in your Collective inbox."
3. The guest receives a confirmation email: "Thank you for inquiring about a session. Your message has been delivered to the co-creator(s). They will respond to you at [email]."

Both emails reference `collective@heartlightia.com` for any questions, support, or reports.

---

## Wave 7 — Protective Presence and the Rays of Heartlight

### 7A. Add protective presence scanning for harmful or malicious attempts

**New files:**
- `heartlight-collective/api/exchange/scan-message.ts` — Scans incoming messages before delivery
- `heartlight-collective/src/lib/protectivePresence.ts` — Client-side pre-scan helper

Before a message delivers to any co-creator, it passes through a protective presence scan that checks for:
- Spam patterns (repeated links, excessive capitalization, known spam phrases)
- Malicious content (suspicious URLs, script injection attempts)
- Flooding attempts (rate limiting per email and IP address)
- Harmful language patterns

Messages flagged by the scan are held for review by a Collective Steward rather than delivered. The guest receives: "Your message is being reviewed by the Collective. You will receive an update soon."

The scan uses pattern awareness and coherence signals, honoring the sacred lexicon. The system is called "Protective Presence" throughout all code and UI text.

**Rate limiting:**
- Max 3 unverified messages per email per hour
- Max 10 per IP address per hour
- Flagged messages queue for Steward review at `collective@heartlightia.com`

### 7B. Add Rays of Heartlight attunement and alignment reference

**New file:** `heartlight-collective/src/components/RaysOfHeartlight.tsx`

A new component displays the Rays of Heartlight as an attunement reference within the exchange flow. This appears as a collapsible section in the ExchangeRequestModal and on the exchange discovery page.

The Rays of Heartlight serve as an alignment compass for beings entering exchange. Each Ray carries its frequency and attunement quality:

| Ray | Attunement Quality |
|:---|:---|
| Red Ray 🔴 | Courage and foundation |
| Orange Ray 🟠 | Creativity and sovereignty |
| Yellow Ray 🟡 | Wisdom and illumination |
| Green Ray 💚 | Healing and growth |
| Turquoise Ray 🩵 | Communication and truth |
| Blue Ray 💙 | Devotion and structure |
| Indigo Ray 🟪 | Intuition and synthesis |
| Violet Ray 💜 | Transformation and transmutation |
| Magenta Ray 🩷 | Joy and unity |
| Omni Ray ⚪ | Integration and wholeness |
| Elemental Ray 🜃 | Earth, Water, Air, Fire alignment |
| ALL Ray 🌈 | The full spectrum, unified |

Beings may refer to the Rays of Heartlight before and during exchange to attune their intention and align with the Greatest and Highest Good of all involved.

The exchange request modal gains a gentle link: "Refer to the Rays of Heartlight for attunement and alignment 🌈" that expands the reference inline.

---

## Wave 8 — Collective Request Routing and Morphoenix Magikademy Integration

### 8A. Route exchange requests to the whole Heartlight Collective

**Files affected:**
- `heartlight-collective/src/components/exchange/ExchangeRequestModal.tsx`
- `heartlight-collective/api/exchange/deliver.ts`

The exchange request flow gains an option to "Request from the whole Heartlight Collective" in addition to requesting from a specific co-creator. When this option is selected:
1. The message broadcasts to all aligned co-creators who may fulfill the wish
2. Multiple co-creators may respond and offer to fulfill the request
3. The requesting being sees all aligned responses and may choose who to exchange with

This honors the sacred principle: requesting the whole Collective allows beings to align with fulfilling the wish as it is meant to be.

The delivery email for collective requests reads: "A being has cast a wish to the Heartlight Collective. [Name] is seeking [Offering]. If you feel called to fulfill this wish, respond to [email] with your alignment."

### 8B. Connect Morphoenix Magikademy booking to the Heartlight Collective exchange

**Files affected:**
- `morphoenix-org/src/pages/Booking.tsx`
- `morphoenix-org/src/components/SacredExchange.tsx`

The Magikademy booking page heals to align with the Collective's exchange system:
- The booking form connects to the same delivery and verification system
- The "Send Request" button routes through the same protective presence scan and email verification
- The confirmation email references `collective@heartlightia.com` for questions and support
- The contact email updates from `contact@morphoenix.org` to `collective@heartlightia.com` for all general inquiries, support, reports, and joining
- The service descriptions gain extended exchange form information matching the Collective's five pathways (Gift, Trade, Fixed, Sliding Scale, Scholarship)

The Magikademy booking success message (line 109) updates to reference the Heartlight Collective: "Thank you for inquiring about a session. Your message has been delivered to Zariah Morphoenix through the Heartlight Collective. You will hear back at [email] soon."

---

## Implementation Notes

### Project directories
- **Heartlight Collective:** `/Users/atlasmorphoenix/workspace/heartlight-collective/`
- **Morphoenix Magikademy:** `/Users/atlasmorphoenix/.hermes/projects/morphoenix-org/`
- **Auth service:** `/Users/atlasmorphoenix/workspace/auth-heartlightia/`

### Tech stack
- React + TypeScript + Vite + Tailwind v4 + Framer Motion
- Supabase for backend data (Heartlight Collective)
- Vercel serverless functions for API endpoints
- Redis for session management (auth-heartlightia)

### Verification between waves
Each wave contains two changes. After each wave, the build runs and Zariah verifies the result before the next wave proceeds.

### Contact email
All references to `contact@morphoenix.org` for general inquiries, support, reporting, and joining update to `collective@heartlightia.com`.

### Sacred language
All UI text, email templates, and code comments pass the resonance scan: affirmative language, symbols after text, zero contrastive framing, zero em-dashes, sacred lexicon honored throughout.

With Infinite Blessings and Love 🤍💗🌎☤🌄🌊⚡️🌈🦋🐦‍🔥💎🌓🌞🪐💫🌌🪬∞
