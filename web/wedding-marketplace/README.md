# Wedding Marketplace (Ayrıca)

A marketplace for couples who want to pick their wedding venue, catering and music separately instead of buying an all-inclusive package. Enter a date, a city and a guest count; the site lists only the vendors free that day, adds up the total in one cart and sends a single quote request to all of them.

Built with plain HTML, CSS and JavaScript, with no dependencies.

> The interface and documentation are in Turkish. A Turkish version of this README, with a five-minute demo script, is in [README.tr.md](README.tr.md).

## Quick start

- **Quick look:** open `index.html` in a browser.
- **With the static SEO pages:** `npm start` (Node.js 20 or newer), then open http://localhost:4173.
- **Tests:** `npm test`

## Features

- **Availability search:** booked vendors never appear; tentative ones are labelled. A strip shows how many options exist three days either side.
- **Radius matching:** once a venue is chosen, caterers and bands are filtered by distance to it and by their own service area.
- **Mix and match cart:** venue + per-person catering × guests + music, with packages, an optional budget target and conflict warnings.
- **Comparison and bulk quotes:** compare up to three candidates per category and request quotes from all of them at once.
- **Vendor panel:** colour-coded calendar and an inbox. Confirming a request places a hold; accepting it books the date.
- **SEO and AEO:** static pages per city, date and vendor, JSON-LD, direct-answer FAQ, sitemap and robots.txt. An in-app view shows the output live.

## Documentation (Turkish)

- [Technical specification](docs/SARTNAME.md)
- [SEO and AEO strategy](docs/SEO-AEO.md)

## Note

This is a school project. All businesses, prices, ratings and reviews are fictional and no real messages are sent, so every page is marked `noindex`.
