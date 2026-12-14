# Sudoku

A complete Sudoku game for Windows with a generated puzzle every time.

Built with C#, Windows Forms and .NET 10.

## Features

- **Three difficulty levels:** Easy, Medium and Hard, each with a freshly generated puzzle.
- **Mistakes and hints:** up to 3 mistakes per game and 3 hints.
- **Notes mode:** pencil in candidate numbers in each cell.
- **Undo:** step back through your moves (correct entries and hints stay locked so the score can't be gamed).
- **Scoring and timer**, with a pause button.
- **Save and resume:** an unfinished game is offered again the next time you open the app.
- **Records:** best results for each difficulty are kept in a leaderboard.
- **Animated solver:** watch a backtracking solver fill in the board at adjustable speed.
- **Light and dark themes**, plus a highlight effect when a row, column or box is completed.

Saves, records and preferences are stored in `%AppData%\SudokuOyunu2\`.

## How to run

Requires Windows and the [.NET 10 SDK](https://dotnet.microsoft.com/download).

- Open `Sudoku.slnx` in Visual Studio and press **F5**, or
- run `dotnet run --project Sudoku` from this folder.

The source code and UI text are in Turkish.
