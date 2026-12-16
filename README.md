# WonglaoGame

เว็บเกมปาร์ตี้ภาษาไทยสำหรับเล่นด้วยมือถือเครื่องเดียว ส่งต่อกันในวงเพื่อน คู่รัก และกลุ่มเพื่อน

## Technology

- React 19
- TypeScript
- Vite
- CSS (Mobile-first)
- Biome (Lint / Format)

## Requirements

- Node.js 22.12.0 or newer
- npm

## Getting started

```bash
npm install
npm run dev
```

เปิด URL ที่ Vite แสดงใน Terminal หรือเปิดจากอุปกรณ์อื่นในเครือข่ายเดียวกันโดยใช้ Network URL

## Scripts

- `npm run dev` — เปิด development server
- `npm run build` — ตรวจ TypeScript และสร้าง production build
- `npm run preview` — เปิดดู production build
- `npm run lint` — ตรวจ lint
- `npm run format` — จัดรูปแบบโค้ด
- `npm run check` — ตรวจ lint และ formatting โดยไม่แก้ไฟล์
- `npm test` — รันทดสอบ unit test ของระบบสุ่มและการคำนวณตำแหน่งวงล้อ

## Phase 1 scope

**Status: CLOSED — UAT passed and formal closure approved by the project owner on 2026-12-16.**

- React + TypeScript + Vite foundation
- Warm Charcoal / Whisky Amber visual direction
- Mobile-first home screen
- Featured wheel entry screen (wheel engine is not part of Phase 1)
- Upcoming game catalog
- Responsive layout and accessibility foundations

PWA installation, offline caching, persistent game state, sound, vibration, and advanced device integration are scheduled for later phases.

See the [Phase 1 UAT and Closure Report](docs/phase-1/UAT-REPORT.md) for the owner test result and formal approval record.

## Phase 2 — Playable Wheel

**Status: IN PROGRESS — Group category wheel MVP.**

- Group mode only (3 people or more); Duo is deferred.
- Category-first randomization followed by a card from the winning category.
- Icon-only wheel segments and automatic spin stop.
- Winner flash, zoom-in, result reveal, and zoom-out sequence.
- Initial Thai content pack: 6 categories and 72 prompts.
- Result card displayed below the stopped wheel to protect text readability on iPhone.
- Wheel phase state machine, Reduced Motion behavior, and 1,000-round category/card consistency test.

Specification: [docs/phase-2/PHASE-2-SPEC.md](docs/phase-2/PHASE-2-SPEC.md)  
Development log: [docs/phase-2/DEVELOPMENT-LOG.md](docs/phase-2/DEVELOPMENT-LOG.md)

Working branch: `feature/phase-2-playable-wheel`

## Design principles

- Content and real usage context first
- Thumb-friendly primary action
- 8-point spacing scale
- Restrained typography and a single accent color
- Human Thai copywriting
- Accessible contrast and visible focus states
- Reduced-motion support

## Project operating standards

- Local working folder: `C:\Users\MMK001\WonglaoGame`
- Repository: https://github.com/jirawat00123/WonglaoGame
- Project-wide UX/UI rules: [docs/design/UX-UI-STANDARDS.md](docs/design/UX-UI-STANDARDS.md)
- Phase 1 UAT and closure record: [docs/phase-1/UAT-REPORT.md](docs/phase-1/UAT-REPORT.md)
- Phase 2 specification: [docs/phase-2/PHASE-2-SPEC.md](docs/phase-2/PHASE-2-SPEC.md)

All future phases and UI changes must follow the project-wide UX/UI standards. Do not merge a Phase branch into `main` without separate explicit authorization from the project owner.
