# Projects

A collection of projects I built while studying: four Windows desktop games written in C# with Windows Forms, three websites built with React and TypeScript, and one in plain JavaScript.

## Desktop games (C# / Windows Forms / .NET 10)

| Project | What it is |
|---|---|
| [Horse Race](desktop-games/horse-race) | Two horses race to the finish line at random speeds, with progress bars showing who is ahead. |
| [Turkey Map Quiz](desktop-games/turkey-map-quiz) | Find Turkey's 81 provinces on an interactive map, with four game modes, regions, lives and a timer. |
| [Fly Catcher](desktop-games/fly-catcher) | A reflex game: catch the fly that jumps around the window as many times as you can in 30 seconds. |
| [Sudoku](desktop-games/sudoku) | A full Sudoku game with three difficulty levels, notes, hints, undo, save/resume, records, a dark theme and an animated solver. |

## Websites (React 19 / TypeScript / Vite / Tailwind CSS)

| Project | What it is |
|---|---|
| [Apartment Management](web/apartment-management) | A management system for apartment buildings: dues, cash book, announcements, maintenance requests, voting, reservations and WhatsApp reminders. |
| [Baby Clothing Store](web/baby-clothing-store) | A storefront for baby and kids' clothing with filters, a cart and ordering over WhatsApp. |
| [Flower Shop](web/flower-shop) | A boutique florist website with collections, a scroll-driven hero video, local SEO and ordering over WhatsApp. |

## Website (plain HTML, CSS and JavaScript)

| Project | What it is |
|---|---|
| [Wedding Marketplace](web/wedding-marketplace) | Pick a wedding venue, catering and music separately: date-based availability, a combined budget cart, bulk quote requests and static SEO pages. |

## Running the projects

**Desktop games:** you need Windows and the [.NET 10 SDK](https://dotnet.microsoft.com/download). Open the `.slnx` file in Visual Studio and press F5, or run from the project folder:

```bash
dotnet run --project <ProjectName>
```

**React websites:** you need [Node.js](https://nodejs.org) 20 or newer. In the project folder:

```bash
npm install --legacy-peer-deps
npx vite --port 5173
```

Then open http://localhost:5173 in your browser. Wedding Marketplace needs no install: open its `index.html`.

Each project folder has its own README with more details. The websites also include the original Turkish README as `README.tr.md`.

## Note

These are school projects. The shops and buildings in them are not real businesses, and all phone numbers, addresses and customer data are placeholders.
