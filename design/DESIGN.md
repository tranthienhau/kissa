# Kissa - Design System

Vertical short-drama streaming app. Audience: women 30-60 in India and the South Asian diaspora. Simple, fast, readable for older eyes. Bright light UI; the video player itself is full-bleed.

## Color (use ONLY these colors; no default violet/indigo-purple, no flat neutral grey)
- Background: #F4F4FC (cool tinted near-white)
- Surface (cards, sheets): #FFFFFF
- Surface alt (grouped rows): #ECECF8
- Accent (primary actions, active tab, progress): #3F4BFF ultramarine
- Accent tint (chips, selected fills): #E6E8FF
- Accent pressed: #3742E0
- Support gold (coins, VIP, rewards): #FFD166, always with dark #0C0D1F labels
- Support strong (gold icons/lines on white): #C58500
- Text primary #0C0D1F, secondary #45475F, tertiary #6A6C85
- Border #DCDDF0, input/control border #8B92BE
- Status: success #0E7C3A on #E3F4E9, warning #A75906 on #FAEFE1, danger #CE2020 on #FBE5E5
- Hero gradient (only surface that carries white text): #3F4BFF -> #3742E0
- Over video: dark translucent bubbles rgba(12,13,31,.6) with white text and icons

## Typography
- UI + body: Kumbh Sans. Display (hero titles, series titles, wordmark): Anton.
- Display 32 / 700, Title 20 / 600, Body 16 / 400, Label 14 / 500, Caption 13 / 500.
- Minimum text 12px (13px chips and tags, 14px legal text). Use only these 5 sizes. Reading text and captions over video at 16px.

## Frame
- 393x852 mobile. Top safe area ~59px, bottom ~34px kept clear.

## Shape, spacing, elevation, icons
- Radius: card 20, control 14, input 12, pill 999, poster tiles 14.
- 8pt spacing (4, 8, 12, 16, 24, 32), screen edge padding 20px.
- Soft card shadow only: 0 1px 2px rgba(12,13,31,.04) + 0 8px 24px rgba(12,13,31,.06).
- One icon set: rounded outline, 24px, 1.75 stroke (Lucide style). Tap targets >= 48pt.

## Shared components
- Bottom tab bar: flat white bar with exactly 4 tabs in this order: Home (house), Rewards (gift), My List (bookmark), Profile (user-circle). Active tab icon + label in accent #3F4BFF, inactive in #6A6C85, labels 13px. Never rename, reorder, add or remove tabs. Hidden on full-screen player, sheets, store, VIP and onboarding screens.
- Coin balance pill: white pill, gold coin icon (#FFD166 disc), balance number 14/700 in #0C0D1F. Top-right on Home, Rewards, Coin store and the unlock sheet.
- Episode lock badge: dark translucent pill with a lock icon and 'EP 11'.
- Primary button: pill 52px tall, #3F4BFF fill, white 16/600 label, pressed #3742E0, disabled 40% opacity.
- Secondary button: pill, white fill, 1.5px #3F4BFF border, accent label.
- Gold button (VIP, coins): pill, #FFD166 fill, dark #0C0D1F 16/700 label.
- Card: 20px radius, white, soft shadow. Chip: pill, #E6E8FF fill, #3F4BFF text 13/600.
- Poster tile: 3:4 real photo, 14px radius, episode count chip bottom-left.
- Input: 12px radius, white, 1px #8B92BE border, focus 2px accent ring, error danger.

## Imagery
Real photography only: cinematic Indian family drama stills (sarees, kurtas, weddings, havelis, modern Mumbai homes), warm dramatic light. Empty states and onboarding also use real photos. NO 3D renders, claymorphism, isometric, CGI or glossy plastic objects.

## Gradient + focal rules
Any surface with white text uses the hero gradient #3F4BFF -> #3742E0 or a dark photo overlay, nothing lighter. Flat tab bar. One bold focal element per screen. Pills on a gradient use a dark translucent fill.

## Meaning of color
Red only for errors and destructive actions. Locks and limits use neutral or gold, not red.

## Copy scope
Do not mention: Netflix, TikTok, YouTube, ReelShort, DramaBox, crypto, NFT, betting, AI-generated. Prices in Indian rupees written as 'Rs'. No invented person names beyond those in the brief (Meera, Sunita Sharma).
