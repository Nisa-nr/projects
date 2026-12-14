# Turkey Map Quiz

A geography game for learning the 81 provinces of Turkey. The map is drawn from GeoJSON data, and you answer questions by clicking provinces on it.

Built with C#, Windows Forms and .NET 10.

## Game modes

- **Classic:** a province name is shown; find it on the map.
- **License plate:** a plate code (01–81) is shown; find the matching province.
- **Reverse:** a province is highlighted; pick its name from four choices.
- **Study:** explore the map freely and hover over provinces to learn them.

You can play on the whole country or on a single region. Each game gives you 3 lives and 60 seconds per question, and your score is shown as you play.

## Features

- Map rendered from `turkiye-iller.geojson` with its own projection and hover highlighting
- Region filter, timer bar, lives and scoring
- Light and dark themes (your choice is remembered)

## How to run

Requires Windows and the [.NET 10 SDK](https://dotnet.microsoft.com/download).

- Open `TurkeyMapQuiz.slnx` in Visual Studio and press **F5**, or
- run `dotnet run --project TurkeyMapQuiz` from this folder.

The source code and UI text are in Turkish.
