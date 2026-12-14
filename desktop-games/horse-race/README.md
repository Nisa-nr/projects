# Horse Race

A simple Windows Forms game where two horses race to the finish line. Each tick of a timer moves both horses forward by a random amount, and two progress bars show how far each one has run. When a horse crosses the line, the winner (or a tie) is announced.

Built with C#, Windows Forms and .NET 10.

## How to run

Requires Windows and the [.NET 10 SDK](https://dotnet.microsoft.com/download).

- Open `HorseRace.slnx` in Visual Studio and press **F5**, or
- run `dotnet run --project HorseRace` from this folder.

Click the start button to begin a new race.

## What it shows

- Using a `Timer` for animation
- Moving `PictureBox` controls with random steps (`Random`)
- Keeping `ProgressBar` values in sync with the race
- Images stored as project resources

The source code and UI text are in Turkish.
