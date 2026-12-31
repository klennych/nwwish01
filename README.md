# ✨ To Kanmani, From My Heart — 2026 → 2027 💛

A private, cinematic, mobile-friendly New Year keepsake & surprise experience made with love for **Kanmani (Lalli Maa)** by **KLenny** — built with **Next.js 16**, **Three.js**, **Framer Motion**, **Web Audio API**, **ImageKit**, and **Firebase / SQLite**.

---

## 🌟 The 13-Chapter Journey

### Before Midnight (2026 Story)
1. **`/welcome`** — Starry midnight opening with 3D space warp (`"Hey Kanmani..."`) & background **Midnight Felt Piano** music.
2. **`/2026`** — Interactive 2026 calendar highlighting **Last Sunday Morning (Dec 27)**, **Dec 31**, and all your important dates & stories.
3. **`/memories`** — Interactive photo & video gallery with **3D Cards**, **Polaroids**, **2026 Timeline**, auto-looping videos, full-screen viewer, and **direct Upload Photo / Video** right on the page.
4. **`/my-words`** — Heartfelt messages with typing reveal & a sealed handwritten letter.
5. **`/countdown`** — Real-time **Asia/Kolkata** countdown to `Jan 1, 2027 · 00:00:00` that automatically unlocks 2027 when it hits zero.

### After Midnight (2027 Surprise Chapters ✨)
6. **`/celebration`** — 3D rising sky lanterns, fireworks + real firecracker sounds, `"HAPPY NEW YEAR 2027"`, 2027 stories, bucket list, and wishes.
7. **`/surprise`** — *"I saw someone beautiful in 2026..."* **Front-Camera Mirror Reveal**, **Funny Date Spin Wheel** (50% chance on **ALL OF IT!** ☕🎬), **Catch My Heart**, **Truth or Dare**, **Scratch-Off Date Coupons**, and **Bestie Quiz**.
8. **`/promise`** — Heartfelt 2027 promise + **Jesus Proverb & Blessing** (editable text & image in Admin).
9. **`/voice-note`** — Listen to your pre-recorded voice note or **record live voice notes** right on the page (saved to `/voice-note` and `/admin`).
10. **`/open-when`** — 5 sealed *"Open When..."* envelopes for every mood in 2027.
11. **`/time-capsule`** — Seal secret messages with their own countdown timers (hidden on the page until each timer ends, while Admin can read them anytime).
12. **`/signature`** — Romantic looping signature: *"Made with Love by KLenny → for Lalli Maa 💛"*.
13. **`/feedback`** — Interactive 1–5 star rating with animated mood reactions + your **First 2027 Date Mystery Clue** after submitting.

---

## 🛠️ Admin Studio (`/admin`)

Sign in at **`/admin/login`** (default in `.env.local`: `baby` / `1234`):
- **Dashboard**: Live overview, quick page directory, and **Normal Site (No 2027)** vs **Admin 2027 Site** preview.
- **Content & Words**: Top `Page 1`–`Page 13` switcher to edit any page's text, add/delete paragraphs, upload the Jesus Proverb image, set the voice note & date clue, and toggle pages **Active / Inactive**.
- **Media & Albums**: Upload, edit, replace, hide/show, reorder, or delete photos, videos & albums (files dropped into `public/gallery/` locally also auto-sync into the database!).
- **2026 Timeline**: Click any 2026 calendar date to mark important milestones & stories.
- **2027 Celebration**: Customize fireworks, lanterns, 2027 wishes, stories, bucket list, and countdown target.
- **Feedback & Ratings**: Read Kanmani's star ratings, listen to recorded voice notes, and peek into sealed Time Capsules.
- **Website & Security**: Change website title, theme, animation level, page Active/Inactive controls, and admin password.

---

## 🎨 Icons & Link Sharing Previews

- **Tab & App Icons**: Crisp midnight-blue & metallic-gold glowing sky lantern icons (`src/app/icon.png`, `public/icons/icon-192.png`, `public/icons/icon-512.png`, `src/app/apple-icon.tsx`).
- **Social Sharing Card**: Automatic `1200×630` OpenGraph preview (`src/app/opengraph-image.tsx`) whenever you share the link on WhatsApp, Instagram, Telegram, or iMessage.

---

## 🚀 Quick Start (Local & Vercel)

```bash
npm install
npm run dev
```

Open `http://localhost:3000` for the site or `http://localhost:3000/admin` for the Admin Studio.

### Useful Commands
- `npx tsc --noEmit` — TypeScript check
- `npm run lint` — ESLint check
- `npm run build` — Production build
