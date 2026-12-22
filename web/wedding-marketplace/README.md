# Wedding Marketplace (Ayrıca)

A marketplace for couples who want to pick their wedding venue, catering and music separately instead of buying an all-inclusive package. Enter a date, a city and a guest count; the site lists only the vendors free that day, adds up the total in one cart and sends a single quote request to all of them.

Built with plain HTML, JavaScript and Tailwind CSS 4. The compiled stylesheet is committed, so the site runs without installing anything.

> The interface and documentation are in Turkish. A Turkish version of this README, with a five-minute demo script, is in [README.tr.md](README.tr.md).

## Quick start

- **Quick look:** open `index.html` in a browser.
- **With the static SEO pages:** `npm start` (Node.js 20 or newer), then open http://localhost:4173.
- **Tests:** `npm test`
- **Changing the styles:** edit `src/app.css` or the classes in the markup, then `npm install` once and `npm run css`.

## Features

- **Availability search:** booked vendors never appear; tentative ones are labelled. Each day in the date picker shows how many suitable venues are free.
- **Radius matching:** once a venue is chosen, caterers and bands are filtered by distance to it and by their own service area.
- **"My wedding plan" panel:** venue + per-person catering × guests + music, with packages, an optional budget target and conflict warnings.
- **Comparison and bulk quotes:** favourites and selections sit side by side, and one form asks all of them for a quote.
- **Vendor panel:** colour-coded calendar and an inbox. Confirming a request places a hold; accepting it books the date.
- **Accessible by design:** colour pairs are tested against WCAG AA, everything works from the keyboard, and motion respects the system setting.
- **SEO and AEO:** static pages per city, date and vendor, JSON-LD, direct-answer FAQ, sitemap and robots.txt. An in-app view shows the output live.

## Documentation (Turkish)

- [Technical specification](docs/SARTNAME.md)
- [SEO and AEO strategy](docs/SEO-AEO.md)
- [Design system](docs/TASARIM.md)

## Note

The pictures are real photographs by Flickr photographers, licensed CC BY 2.0 and found through Google's Open Images dataset. They are illustrative: the businesses on the site are fictional and the places in the photos have no connection to them. Every photographer is credited on the site; the list lives in `js/credits.js`.

This is a school project. All businesses, prices, ratings and reviews are fictional and no real messages are sent, so every page is marked `noindex`.
