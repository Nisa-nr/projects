# Petal & Co. – Boutique Florist

A showcase and ordering website for a boutique florist in Kütahya, Turkey. Collections, a flower-care article, the shop's story and its location are all on one page, and orders are placed over WhatsApp.

Built with React 19, TypeScript, Vite and Tailwind CSS.

> The site content is in Turkish. A Turkish version of this README is in [README.tr.md](README.tr.md).

## Getting started

You need [Node.js](https://nodejs.org) 20 or newer, and an internet connection for fonts.

```bash
npm install --legacy-peer-deps
npx vite --port 5173
```

Open http://localhost:5173. To create a production build, run `npm run build`.

## Features

- A scroll-driven hero video of a bouquet being handed from one hand to another.
- A 5-step section showing how the bouquets are prepared.
- Collections (Passion & Love, Elegance & Pastel, Forever, engagement flowers) with product detail views.
- An article with tips for keeping flowers fresh longer.
- WhatsApp ordering: the chosen product and details open as a ready-made message.
- Local SEO: Kütahya location, embedded map and schema.org florist data.
- Mobile-friendly, with a sticky bottom bar on phones.

## Project structure

```
index.html            page shell and SEO tags
public/assets/        cover image and hero video
src/
  main.tsx            entry point
  App.tsx             order of the page sections
  components/         navbar, hero, collections, location, order modal and more
  data/menuData.ts    collections and prices
  assets/images/      product photos
```

## Note

This is a school project, not a real shop. Phone numbers, addresses and social media links are placeholders. `.env.example` is left over from the starter template; no API key is needed to run the site.
