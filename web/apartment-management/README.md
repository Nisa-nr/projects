# Apartment Management System

A management website for apartment buildings and housing complexes. The building manager records monthly dues, collects payments, keeps a cash book, posts announcements and assigns maintenance requests to staff. Residents can see what they owe, report problems, vote in polls and book shared spaces. Dues reminders are sent as personalised WhatsApp messages.

Built with React 19, TypeScript, Vite and Tailwind CSS. There is no database: all data is stored in a single `veri.json` file in the project folder.

> The source code (file names, variables and UI) is in Turkish. A Turkish version of this README is in [README.tr.md](README.tr.md).

## Quick start

You need [Node.js](https://nodejs.org) 22 or newer. An internet connection is needed for fonts and WhatsApp links.

```bash
npm install --legacy-peer-deps
npx vite --port 5173
```

Open http://localhost:5173. On first launch a 3-step setup screen appears (building name and address, blocks/floors/flats, dues amount and the manager account). Tick **"Örnek verilerle doldur"** (fill with sample data) to get a ready-made demo with residents, seven months of dues and expenses, announcements, requests and polls.

Sample accounts created by the demo data:

| Role | Username | Password |
|---|---|---|
| Residents | flat code: `a1`, `a2`, `b3` ... | `apartman123` |
| Staff | `gorevli1`, `gorevli2` | `apartman123` |
| Manager | set during setup | set during setup |

To open the site from a phone on the same Wi-Fi network, start it with `npx vite --port 5173 --host` and use the `Network:` address shown in the terminal.

## Features

**For the manager**

- **Dashboard:** cash balance, this month's collection rate, total receivables, open requests, a 6-month income/expense chart and a building view showing which flats owe money.
- **Dues:** monthly charges (optionally automatic), extra fees, payments by cash, transfer or card, late fees, reversing payments and printable receipts.
- **WhatsApp reminders:** personalised messages to residents with unpaid dues, in a choice of tones (friendly, formal, overdue warning), with tracking of who was messaged.
- **Cash book:** income and expense records, receipt photos and expense breakdown by category.
- **Announcements:** pinnable announcements with read counts.
- **Maintenance requests:** assign staff, add notes and track status (Open, In progress, Resolved).
- **Polls:** one vote per flat; results are hidden until you vote.
- **Shared spaces:** hourly reservations, up to 4 hours, with overlap checking.
- **Parcels and visitors:** track parcels received by staff.
- **Flats and residents:** add people, reset passwords, filter occupied/empty flats, approve sign-up requests, and "view as this person" to see the site from a resident's or staff member's point of view.
- **Settings:** building details, dues amount, due date, late-fee rate, bank details, building photo, theme colour, which modules are enabled, and a full reset.

**For residents:** view dues and receipts, report payments, open requests with photos, vote, make reservations, confirm parcel pickup and send a sign-up request.

**For staff:** see assigned requests and parcel/visitor records.

Also included: light and dark themes, a responsive layout for phone, tablet and desktop, and an SEO-ready login page (meta tags, schema.org data, FAQ, `robots.txt` and `sitemap.xml`).

## Data

- Everything lives in `veri.json` (created on first setup and not committed to Git).
- To back up, copy `veri.json` while the site is stopped. To restore, put the copy back under the same name.
- Writes go to a temporary file first and are then renamed, so the file is not corrupted if something fails mid-write.
- Passwords are stored as scrypt hashes, never in plain text.

## Optional: AI-written reminders

The **"AI ile yaz"** button on the WhatsApp reminder page asks Claude to write the reminder message. To enable it, put a Claude API key on a single line in a file named `claude-anahtar.txt` in the project folder (or set `ANTHROPIC_API_KEY`) and restart. Without a key, ready-made messages for the selected tone are used and everything else works the same. The key file is ignored by Git.

## Project structure

```
index.html            page shell (SEO tags are added by the server)
vite.config.ts        Vite config; loads the server plugin
public/img/           building photo and site icon
server/               API that runs inside Vite as a plugin
  eklenti.ts          Vite plugin: API routes, home page, robots.txt, sitemap
  depo.ts             reading and writing veri.json
  api.ts              API endpoints and role checks
  is.ts               dues, late fees, collections and building layout logic
  hatirlatma.ts       WhatsApp reminder messages and AI
  seo.ts              SEO, schema.org and FAQ
  ornek.ts            sample data
  yardimci.ts         dates, validation, passwords, WhatsApp links
src/
  main.tsx            entry point
  App.tsx             navigation and page switching
  lib/                API calls, forms, dialogs, notifications
  bilesenler/         shared components (tables, cards, building view, charts)
  sayfalar/           pages
  types/              TypeScript types
```

## Note

This is a school project. The building, residents and phone numbers in the sample data are made up.
