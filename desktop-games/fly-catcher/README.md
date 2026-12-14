# Fly Catcher

A quick reflex game. A fly jumps to a random spot in the window every second, and you have 30 seconds to swat it as many times as you can. Your score is shown live, and a progress bar counts down the time.

Built with C#, Windows Forms and .NET 10.

## How to run

Requires Windows and the [.NET 10 SDK](https://dotnet.microsoft.com/download).

- Open `FlyCatcher.slnx` in Visual Studio and press **F5**, or
- run `dotnet run --project FlyCatcher` from this folder.

Press the start button to begin.

## What it shows

- A `Timer`-driven countdown
- Random positioning that keeps the target inside the window
- Click handling and scoring that only counts while the game is running

The source code and UI text are in Turkish.
