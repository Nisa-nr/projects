# Cheri Bebe – Baby & Kids Clothing Store

A single-page storefront for a shop that sells baby and children's clothing. Products can be filtered by category, gender and age. Items added to the cart are sent as a WhatsApp order message, so there is no separate payment system.

Built with React 19, TypeScript, Vite and Tailwind CSS.

> The site content is in Turkish. A Turkish version of this README is in [README.tr.md](README.tr.md).

## Getting started

You need [Node.js](https://nodejs.org) 20 or newer, and an internet connection (product photos and fonts are loaded online).

```bash
npm install --legacy-peer-deps
npx vite --port 5173
```

Open http://localhost:5173. `npm install` is only needed the first time.

## Features

- 60 products in 6 categories, with category, gender and age filters, search and sorting.
- Product detail view with size and colour selection, fabric and care information.
- Cart with quantity controls, a free-shipping threshold and discount coupons.
- Checkout turns the cart and delivery details into a ready-to-send WhatsApp message.
- Size guide and FAQ section.
- Responsive layout with a mobile bottom navigation bar.

## Project structure

```
index.html            page shell
src/
  main.tsx            entry point
  App.tsx             main page, filtering and sorting
  index.css           global styles
  components/         navbar, product card, cart drawer, footer, modals
  context/            cart and user state
  data/products.ts    products and categories
  data/aeoData.ts     FAQ and size chart
  types/              TypeScript types
```

## Troubleshooting

| Problem | Fix |
|---|---|
| `npm error ERESOLVE` | Install with `--legacy-peer-deps` |
| `Port 5173 is in use` | Try another port: `npx vite --port 5180` |
| `npm run dev` fails on port 3000 | Some Windows machines block port 3000; use `npx vite --port 5173` |
| Site looks unstyled or photos are missing | Check your internet connection |

## Note

This is a school project, not a real shop. Phone numbers and addresses are placeholders, and account and cart data stay in the browser only. Product photos are from [Unsplash](https://unsplash.com).
