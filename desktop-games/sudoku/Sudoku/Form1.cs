using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.Linq;
using System.Threading.Tasks;
using System.Windows.Forms;

namespace SudokuOyunu2
{
    /// <summary>Bir hücredeki sayının nereden geldiği. Sayının rengi buna göre belirlenir.</summary>
    public enum CellKind { Empty, Given, Correct, Wrong, Hint, Revealed, Solver }

    public partial class Form1 : Form
    {
        // ---------- Ayarlar ----------
        private const int CellSize = 48;     // Bir hücrenin genişliği/yüksekliği (piksel)
        private const int ThinLine = 1;      // Hücreler arası ince çizgi
        private const int ThickLine = 3;     // 3x3 kutular arası kalın çizgi
        private const int MaxMistakes = 3;   // Hata hakkı
        private const int MaxHints = 3;      // İpucu hakkı
        private const int FlashDuration = 700;   // Tamamlanma efektinin süresi (ms)
        private readonly int[] emptyCellCounts = { 36, 45, 52 };   // Kolay, Orta, Zor
        private static readonly string[] DifficultyNames = { "Kolay", "Orta", "Zor" };
        private static readonly int[] SolverStepsPerTick = { 0, 1, 4, 15, 80, 1000 };   // hız 1..5

        // ---------- Tema ----------
        private SudokuTheme T = SudokuTheme.Light;
        private bool darkTheme;

        // ---------- Yazı tipleri ----------
        private readonly Font givenFont = new Font("Segoe UI", 20F, FontStyle.Bold);
        private readonly Font userFont = new Font("Segoe UI", 20F, FontStyle.Regular);
        private readonly Font noteFont = new Font("Segoe UI", 8F);
        private readonly Font noteFontBold = new Font("Segoe UI", 8F, FontStyle.Bold);
        private readonly Font countFont = new Font("Segoe UI", 7.5F, FontStyle.Bold);
        private readonly Font smallFont = new Font("Segoe UI", 9F);

        // ---------- Oyun verileri ----------
        private readonly SudokuGenerator generator = new SudokuGenerator();
        private readonly Random rnd = new Random();
        private readonly Label[,] cells = new Label[9, 9];
        private int[,] board = new int[9, 9];          // Ekranda görünen sayılar (0 = boş)
        private int[,] solution = new int[9, 9];       // Doğru çözüm
        private bool[,] locked = new bool[9, 9];       // Değiştirilemeyen hücreler (verilen, doğru girilen, ipucu)
        private CellKind[,] kind = new CellKind[9, 9]; // Sayının nereden geldiği

        private int selRow = -1, selCol = -1;   // Seçili hücre (-1 = seçim yok)
        private int seconds, mistakes, score, hintsLeft;
        private bool gameOver;
        private bool paused;
        private int gameId;                     // Her yeni oyunda artar (gecikmeli işlemler eski oyunu karıştırmasın)
        private int lastDifficultyIndex;
        private bool suppressDifficultyEvent;
        private string playerName = "";
        private SaveData? pendingSave;          // Açılışta bulunan yarım oyun

        // ---------- Not modu ----------
        private bool[,,] notes = new bool[9, 9, 10];   // notes[satır, sütun, sayı] (sayı 1-9)
        private bool notesMode;                         // açıkken girilen sayı not olarak yazılır

        // ---------- Geri al ----------
        // Her adımda değişen hücrenin ESKİ hali saklanır.
        // Doğru girilen ve ipucuyla açılan hücreler kalıcıdır, geri alınamaz (puan hilesini önler).
        private sealed record UndoStep(int Row, int Col, int OldValue, bool[] OldNotes, CellKind OldKind);
        private readonly Stack<UndoStep> undoStack = new Stack<UndoStep>();

        // ---------- Tamamlanma efekti ----------
        // Parlayan hücre -> parlamanın başlayacağı an (ms)
        private readonly Dictionary<int, long> flashStart = new Dictionary<int, long>();
        private readonly Stopwatch flashClock = Stopwatch.StartNew();

        // ---------- Çözücü animasyonu ----------
        private sealed record SolverStep(int Row, int Col, int Value);   // Value 0 = geri dönüş
        private IEnumerator<SolverStep>? solverSteps;
        private bool solving, solverDone;
        private int solverStepCount, solverBacktracks;

        // ---------- Kontroller ----------
        private ComboBox cmbDifficulty = null!;
        private Label lblTime = null!, lblMistakes = null!, lblScore = null!, lblSolverInfo = null!;
        private Button btnTheme = null!, btnPause = null!, btnHint = null!, btnUndo = null!, btnNotes = null!;
        private Button btnSolve = null!, btnSolver = null!;
        private TrackBar trackSpeed = null!;
        private Panel boardPanel = null!;
        private Label pauseOverlay = null!;
        private readonly Button[] numButtons = new Button[9];
        private readonly ToolTip toolTip = new ToolTip();
        private readonly System.Windows.Forms.Timer gameTimer = new System.Windows.Forms.Timer { Interval = 1000 };
        private readonly System.Windows.Forms.Timer flashTimer = new System.Windows.Forms.Timer { Interval = 30 };
        private readonly System.Windows.Forms.Timer solverTimer = new System.Windows.Forms.Timer { Interval = 30 };

        public Form1()
        {
            InitializeComponent();
            BuildUI();

            darkTheme = Prefs.LoadDark();
            playerName = Prefs.LoadName();
            pendingSave = SaveStore.Load();   // yarım oyun varsa açılınca sorulacak

            StartNewGame();
            ApplyTheme();

            Shown += Form1_Shown;
            FormClosing += (s, e) => SaveCurrentGame();
            Resize += (s, e) => { if (WindowState == FormWindowState.Minimized) Pause(); };   // küçültünce otomatik duraklat
        }

        // =====================================================================
        //  ARAYÜZ: Bütün kontrolleri kodla oluşturuyoruz
        // =====================================================================
        private void BuildUI()
        {
            AutoScaleMode = AutoScaleMode.None;   // Her şeyi piksel piksel yerleştirdiğimiz için
            Text = "Sudoku";
            Font = new Font("Segoe UI", 10F);
            FormBorderStyle = FormBorderStyle.FixedSingle;
            MaximizeBox = false;
            StartPosition = FormStartPosition.CenterScreen;

            int boardSize = BoardPixelSize();   // 450 piksel

            // --- 1) Üst satır: Zorluk + Yeni Oyun + Rekorlar + Tema ---
            Label lblDifficulty = new Label { Text = "Zorluk:", Location = new Point(20, 22), AutoSize = true };

            cmbDifficulty = new ComboBox { Location = new Point(80, 18), Width = 95, DropDownStyle = ComboBoxStyle.DropDownList };
            cmbDifficulty.Items.AddRange(DifficultyNames);
            cmbDifficulty.SelectedIndex = 0;
            cmbDifficulty.SelectedIndexChanged += CmbDifficulty_SelectedIndexChanged;
            ThemeHelper.MakeThemeable(cmbDifficulty);   // koyu temada da doğru renklerde çizilsin

            Button btnNewGame = new Button { Text = "Yeni Oyun", Location = new Point(185, 16), Size = new Size(90, 30), Font = smallFont };
            btnNewGame.Click += (s, e) => { if (ConfirmAbandon()) StartNewGame(); };

            Button btnRecords = new Button { Text = "Rekorlar", Location = new Point(280, 16), Size = new Size(82, 30), Font = smallFont };
            btnRecords.Click += (s, e) => ShowRecords();

            btnTheme = new Button { Location = new Point(367, 16), Size = new Size(103, 30), Font = smallFont };
            btnTheme.Click += (s, e) => ToggleTheme();

            Controls.Add(lblDifficulty);
            Controls.Add(cmbDifficulty);
            Controls.Add(btnNewGame);
            Controls.Add(btnRecords);
            Controls.Add(btnTheme);

            // --- 2) Bilgi satırı: Süre, Hata, Puan + Duraklat ---
            lblTime = new Label { Location = new Point(20, 62), AutoSize = true };
            lblMistakes = new Label { Location = new Point(140, 62), AutoSize = true };
            lblScore = new Label { Location = new Point(255, 62), AutoSize = true };
            btnPause = new Button { Location = new Point(380, 56), Size = new Size(90, 30), Font = smallFont, TabStop = false };
            btnPause.Click += (s, e) => TogglePause();
            Controls.Add(lblTime);
            Controls.Add(lblMistakes);
            Controls.Add(lblScore);
            Controls.Add(btnPause);

            // --- 3) Tahta: renkli panel + üstünde 81 Label ---
            // Hücreler arasında boşluk bıraktığımız için arkadaki panel çizgi gibi görünüyor.
            boardPanel = new Panel { Location = new Point(20, 95), Size = new Size(boardSize, boardSize) };
            Controls.Add(boardPanel);

            // Duraklatınca tahtanın üstünü kapatan perde (sayılar görünmesin diye)
            pauseOverlay = new Label
            {
                Dock = DockStyle.Fill,
                TextAlign = ContentAlignment.MiddleCenter,
                Font = new Font("Segoe UI", 16F, FontStyle.Bold),
                Text = "Oyun duraklatıldı\n\nDevam etmek için tıkla\nya da P tuşuna bas",
                Cursor = Cursors.Hand,
                Visible = false,
            };
            pauseOverlay.Click += (s, e) => Resume();
            boardPanel.Controls.Add(pauseOverlay);

            for (int r = 0; r < 9; r++)
            {
                for (int c = 0; c < 9; c++)
                {
                    Label cell = new Label
                    {
                        Size = new Size(CellSize, CellSize),
                        Location = new Point(CellPos(c), CellPos(r)),
                        TextAlign = ContentAlignment.MiddleCenter,
                        Font = userFont,
                        Cursor = Cursors.Hand,
                        Tag = r * 9 + c   // Hangi hücre olduğunu Tag'de saklıyoruz
                    };
                    cell.Click += Cell_Click;
                    cell.Paint += Cell_Paint;   // boş hücrelerdeki notları çizer
                    boardPanel.Controls.Add(cell);
                    cells[r, c] = cell;
                }
            }

            // --- 4) Sayı tuşları: 1-9 ve Sil ---
            int padTop = 95 + boardSize + 12;
            for (int i = 0; i < 10; i++)
            {
                int value = (i < 9) ? i + 1 : 0;   // 0 = Sil
                Button b = new Button
                {
                    Text = (i < 9) ? value.ToString() : "Sil",
                    Location = new Point(20 + i * 45, padTop),
                    Size = new Size(42, 42),
                    Font = new Font("Segoe UI", (i < 9) ? 14F : 10F, FontStyle.Bold),
                    TabStop = false
                };
                b.Click += (s, e) => EnterNumber(value);
                if (value != 0)
                {
                    numButtons[value - 1] = b;
                    b.Paint += (s, e) => DrawRemainingCount(e.Graphics, b, value);   // sağ alttaki küçük sayaç
                }
                Controls.Add(b);
            }

            // --- 5) Alt satır: Geri Al + Not + İpucu + Çözümü Göster ---
            int bottomTop = padTop + 54;
            // Genişlikler yazılara göre: 90 + 125 + 90 + 130 + 3 boşluk x 5 = 450 (tahta genişliği).
            // 9 punto yazı, ekran %125 ölçekteyken de yazıların tek satıra sığmasını sağlar.
            btnUndo = new Button { Text = "↶ Geri Al", Location = new Point(20, bottomTop), Size = new Size(90, 36), TabStop = false, Font = smallFont };
            btnUndo.Click += (s, e) => Undo();

            btnNotes = new Button { Location = new Point(115, bottomTop), Size = new Size(125, 36), TabStop = false, Font = smallFont };
            btnNotes.Click += (s, e) => ToggleNotesMode();

            btnHint = new Button { Location = new Point(245, bottomTop), Size = new Size(90, 36), TabStop = false, Font = smallFont };
            btnHint.Click += (s, e) => GiveHint();

            btnSolve = new Button { Text = "Çözümü Göster", Location = new Point(340, bottomTop), Size = new Size(130, 36), TabStop = false, Font = smallFont };
            btnSolve.Click += (s, e) => ShowSolution();

            Controls.Add(btnUndo);
            Controls.Add(btnNotes);
            Controls.Add(btnHint);
            Controls.Add(btnSolve);

            // --- 6) Çözücü satırı: Çözücüyü İzle + Hız + adım sayacı ---
            int solverTop = bottomTop + 44;
            btnSolver = new Button { Location = new Point(20, solverTop), Size = new Size(140, 32), TabStop = false, Font = smallFont };
            btnSolver.Click += (s, e) => ToggleSolver();

            Label lblSpeed = new Label { Text = "Hız:", Location = new Point(168, solverTop + 7), AutoSize = true, Font = smallFont };
            trackSpeed = new TrackBar
            {
                Location = new Point(200, solverTop + 2),
                Size = new Size(120, 30),
                AutoSize = false,
                Minimum = 1,
                Maximum = 5,
                Value = 3,
                TickStyle = TickStyle.None,
                TabStop = false,
            };
            // İki satırlık: "Çözüldü!" + adım sayıları
            lblSolverInfo = new Label
            {
                Location = new Point(325, solverTop - 2),
                Size = new Size(150, 36),
                Font = new Font("Segoe UI", 8.5F),
                TextAlign = ContentAlignment.MiddleLeft,
            };

            Controls.Add(btnSolver);
            Controls.Add(lblSpeed);
            Controls.Add(trackSpeed);
            Controls.Add(lblSolverInfo);

            ClientSize = new Size(20 + boardSize + 20, solverTop + 32 + 16);

            // --- İpuçları (fare üzerine gelince) ---
            toolTip.SetToolTip(btnUndo, "Son hamleyi geri al (Ctrl+Z)");
            toolTip.SetToolTip(btnNotes, "Not modunu aç/kapat (N tuşu)\nShift + sayı ile not modu kapalıyken de not yazabilirsin");
            toolTip.SetToolTip(btnPause, "Oyunu duraklat / devam et (P tuşu)");
            toolTip.SetToolTip(btnTheme, "Açık / koyu tema");
            toolTip.SetToolTip(btnRecords, "Her zorluk için en hızlı 10 çözüm");
            toolTip.SetToolTip(btnSolver, "Bilgisayar bulmacayı geri izleme (backtracking) algoritmasıyla adım adım çözer");
            toolTip.SetToolTip(trackSpeed, "Çözücü hızı");

            // --- Zamanlayıcılar ---
            gameTimer.Tick += (s, e) => { seconds++; UpdateInfo(); };
            flashTimer.Tick += (s, e) => UpdateFlashes();
            solverTimer.Tick += (s, e) => SolverTick();
        }

        // Hücrenin panel içindeki konumu (kalın çizgileri de hesaba katar)
        private int CellPos(int index)
        {
            return ThickLine + index * (CellSize + ThinLine) + (index / 3) * (ThickLine - ThinLine);
        }

        private int BoardPixelSize()
        {
            return CellPos(8) + CellSize + ThickLine;
        }

        // =====================================================================
        //  OYUN AKIŞI
        // =====================================================================

        /// <summary>Oyun oynanabilir durumda mı? (bitmemiş, duraklatılmamış, çözücü çalışmıyor)</summary>
        private bool CanPlay => !gameOver && !paused && !solving;

        private void StartNewGame()
        {
            ResetTransientState();

            generator.Generate(emptyCellCounts[cmbDifficulty.SelectedIndex]);
            board = generator.Puzzle;
            solution = generator.Solution;
            locked = new bool[9, 9];
            kind = new CellKind[9, 9];
            notes = new bool[9, 9, 10];

            for (int r = 0; r < 9; r++)
            {
                for (int c = 0; c < 9; c++)
                {
                    if (board[r, c] != 0)
                    {
                        locked[r, c] = true;    // Başta verilen sayılar değiştirilemez
                        kind[r, c] = CellKind.Given;
                    }
                    ApplyCellText(r, c);
                }
            }

            seconds = 0;
            mistakes = 0;
            score = 0;
            hintsLeft = MaxHints;
            gameOver = false;
            SaveStore.Delete();   // eski kayıt artık geçersiz

            RefreshColors();
            UpdateInfo();
            gameTimer.Start();
        }

        // Yeni oyun / kayıttan yükleme öncesi ortak sıfırlama
        private void ResetTransientState()
        {
            gameId++;
            solverTimer.Stop();
            solving = false;
            solverSteps = null;
            lblSolverInfo.Text = "";
            ClearFlashes();
            undoStack.Clear();
            notesMode = false;
            UpdateNotesButton();
            paused = false;
            pauseOverlay.Visible = false;
            selRow = -1;
            selCol = -1;
        }

        // Oyun ortasında yeni oyun/zorluk değişikliği için onay
        private bool ConfirmAbandon()
        {
            if (!HasProgress()) return true;
            bool wasPaused = paused;
            gameTimer.Stop();
            bool ok = MessageBox.Show(this, "Devam eden oyunun silinecek. Emin misin?", "Sudoku",
                                      MessageBoxButtons.YesNo, MessageBoxIcon.Question) == DialogResult.Yes;
            if (!ok && !wasPaused && !gameOver) gameTimer.Start();
            return ok;
        }

        // Oyuncu bu oyunda bir şey yaptı mı? (Hiç oynamadıysa onay sormaya / kaydetmeye gerek yok)
        private bool HasProgress()
        {
            if (gameOver || solving) return false;
            if (seconds >= 10 || undoStack.Count > 0 || hintsLeft < MaxHints) return true;
            for (int r = 0; r < 9; r++)
                for (int c = 0; c < 9; c++)
                    if (kind[r, c] != CellKind.Given && kind[r, c] != CellKind.Empty) return true;
            return false;
        }

        private void CmbDifficulty_SelectedIndexChanged(object? sender, EventArgs e)
        {
            if (suppressDifficultyEvent) return;
            if (ConfirmAbandon())
            {
                lastDifficultyIndex = cmbDifficulty.SelectedIndex;
                StartNewGame();
            }
            else
            {
                // Vazgeçildi: eski zorluğa geri dön (olayı tekrar tetiklemeden)
                suppressDifficultyEvent = true;
                cmbDifficulty.SelectedIndex = lastDifficultyIndex;
                suppressDifficultyEvent = false;
            }
        }

        private void Cell_Click(object? sender, EventArgs e)
        {
            if (paused || solving || sender is not Label label) return;
            int index = (int)label.Tag!;
            ActiveControl = null;   // Odak bir butonda kalmasın (yoksa Space/Enter o butona basar)
            SelectCell(index / 9, index % 9);
        }

        private void SelectCell(int row, int col)
        {
            if (paused || solving) return;
            selRow = row;
            selCol = col;
            RefreshColors();
        }

        // Klavye: 1-9 sayı girer, Shift+1-9 not yazar, Delete/Backspace siler, ok tuşları hücre değiştirir
        //         Ctrl+Z geri alır, N not modunu açıp kapatır, P duraklatır
        protected override bool ProcessCmdKey(ref Message msg, Keys keyData)
        {
            if (keyData == Keys.P) { TogglePause(); return true; }
            if (paused || solving) return base.ProcessCmdKey(ref msg, keyData);

            if (keyData == (Keys.Control | Keys.Z)) { Undo(); return true; }
            if (keyData == Keys.N) { ToggleNotesMode(); return true; }

            if (selRow >= 0)
            {
                switch (keyData)
                {
                    case Keys.Up: SelectCell((selRow + 8) % 9, selCol); return true;
                    case Keys.Down: SelectCell((selRow + 1) % 9, selCol); return true;
                    case Keys.Left: SelectCell(selRow, (selCol + 8) % 9); return true;
                    case Keys.Right: SelectCell(selRow, (selCol + 1) % 9); return true;
                    case Keys.Delete:
                    case Keys.Back:
                        EnterNumber(0);
                        return true;
                }

                Keys key = keyData & Keys.KeyCode;
                Keys mods = keyData & Keys.Modifiers;
                int digit = 0;
                if (key >= Keys.D1 && key <= Keys.D9) digit = key - Keys.D0;
                else if (key >= Keys.NumPad1 && key <= Keys.NumPad9) digit = key - Keys.NumPad0;

                if (digit > 0 && (mods == Keys.None || mods == Keys.Shift))
                {
                    EnterNumber(digit, asNote: mods == Keys.Shift);
                    return true;
                }
            }
            return base.ProcessCmdKey(ref msg, keyData);
        }

        // Seçili hücreye sayı yazar (0 = siler) ve doğru/yanlış kontrolü yapar.
        // Not modu açıksa (ya da Shift basılıysa) sayıyı not olarak ekler/kaldırır.
        private void EnterNumber(int number, bool asNote = false)
        {
            if (!CanPlay || selRow < 0) return;
            if (locked[selRow, selCol]) return;   // Verilen veya doğru girilmiş hücre değişmez

            int row = selRow, col = selCol;

            if (number == 0)   // Silme: hem sayıyı hem notları temizler
            {
                if (board[row, col] == 0 && !HasNotes(row, col)) return;
                PushUndo(row, col);
                board[row, col] = 0;
                kind[row, col] = CellKind.Empty;
                ClearNotes(row, col);
                ApplyCellText(row, col);
                RefreshColors();
                UpdateInfo();
                return;
            }

            if (notesMode || asNote)   // NOT: sayıyı not olarak aç/kapat
            {
                if (board[row, col] != 0) return;   // dolu hücreye not yazılmaz
                PushUndo(row, col);
                notes[row, col, number] = !notes[row, col, number];
                RefreshColors();
                UpdateInfo();
                return;
            }

            if (board[row, col] == number) return;   // Aynı yanlış sayı tekrar girilirse ceza yok

            if (number == solution[row, col])
            {
                // DOĞRU: yeşil yaz, kilitle, puan ver, ilgili notları temizle
                board[row, col] = number;
                kind[row, col] = CellKind.Correct;
                locked[row, col] = true;
                score += 10;
                RemoveNotesAfterPlacement(row, col, number);
                ApplyCellText(row, col);
                CheckCompletions(row, col);   // satır/sütun/kutu bittiyse parlat
            }
            else
            {
                // YANLIŞ: kırmızı yaz, hata say, puan düş
                PushUndo(row, col);
                board[row, col] = number;
                kind[row, col] = CellKind.Wrong;
                mistakes++;
                score = Math.Max(0, score - 5);
                ApplyCellText(row, col);
            }

            RefreshColors();
            UpdateInfo();

            if (mistakes >= MaxMistakes)
                EndGame(false);
            else if (IsBoardComplete())
                FinishWin();
        }

        private void GiveHint()
        {
            if (!CanPlay || hintsLeft == 0) return;

            int row = selRow, col = selCol;

            // Seçili hücre yoksa veya zaten doluysa rastgele açık bir hücre seç
            if (row < 0 || locked[row, col])
            {
                List<int> openCells = new List<int>();
                for (int r = 0; r < 9; r++)
                    for (int c = 0; c < 9; c++)
                        if (!locked[r, c]) openCells.Add(r * 9 + c);

                if (openCells.Count == 0) return;
                int pick = openCells[rnd.Next(openCells.Count)];
                row = pick / 9;
                col = pick % 9;
            }

            board[row, col] = solution[row, col];
            kind[row, col] = CellKind.Hint;
            locked[row, col] = true;
            RemoveNotesAfterPlacement(row, col, solution[row, col]);
            ApplyCellText(row, col);
            hintsLeft--;

            SelectCell(row, col);
            CheckCompletions(row, col);
            UpdateInfo();

            if (IsBoardComplete()) FinishWin();
        }

        private void ShowSolution()
        {
            if (!CanPlay) return;

            gameTimer.Stop();   // soru açıkken süre işlemesin
            DialogResult answer = MessageBox.Show(this, "Çözümü görürsen oyun biter. Emin misin?", "Sudoku",
                                                  MessageBoxButtons.YesNo, MessageBoxIcon.Question);
            if (answer != DialogResult.Yes)
            {
                gameTimer.Start();
                return;
            }

            for (int r = 0; r < 9; r++)
            {
                for (int c = 0; c < 9; c++)
                {
                    if (locked[r, c]) continue;
                    board[r, c] = solution[r, c];
                    kind[r, c] = CellKind.Revealed;
                    ClearNotes(r, c);
                    ApplyCellText(r, c);
                }
            }

            gameOver = true;
            SaveStore.Delete();
            RefreshColors();
            UpdateInfo();
        }

        private bool IsBoardComplete()
        {
            for (int r = 0; r < 9; r++)
                for (int c = 0; c < 9; c++)
                    if (board[r, c] != solution[r, c]) return false;
            return true;
        }

        // Kazanınca: önce bütün tahta dalga gibi parlar, sonra mesaj gelir
        private async void FinishWin()
        {
            int id = gameId;
            gameOver = true;
            gameTimer.Stop();
            SaveStore.Delete();
            UpdateInfo();
            FlashAll();

            await Task.Delay(FlashDuration + 700);
            if (id != gameId) return;   // bu arada yeni oyun başlatıldıysa eski mesajı gösterme
            EndGame(true);
        }

        private void EndGame(bool won)
        {
            gameOver = true;
            gameTimer.Stop();
            SaveStore.Delete();
            UpdateInfo();

            string recordLine = "";
            if (won)
            {
                // Rekor tablosuna giriyor mu?
                int diff = cmbDifficulty.SelectedIndex;
                var records = RecordStore.Load();
                int rank = RecordStore.RankOf(records, diff, seconds, score);
                if (rank > 0)
                {
                    string? name = NameDialog.Ask(this,
                        $"★ Yeni rekor! {DifficultyNames[diff]} tablosunda {rank}. sıradasın.\nAdını yaz:",
                        playerName, T);
                    if (name != null)
                    {
                        playerName = name;
                        Prefs.SaveName(name);
                        var entry = new RecordEntry
                        {
                            Name = name, Difficulty = diff, Seconds = seconds, Score = score,
                            Mistakes = mistakes, HintsUsed = MaxHints - hintsLeft, Date = DateTime.Now,
                        };
                        RecordStore.Add(records, entry);
                        recordLine = $"\n★ Rekor tablosunda {rank}. sıradasın!";
                        using var form = new RecordsForm(T, diff, entry);
                        form.ShowDialog(this);
                    }
                }
            }

            string message = won
                ? "Tebrikler, bulmacayı çözdün!\n\nSüre: " + AppFiles.FormatTime(seconds) + "\nPuan: " + score + recordLine
                : MaxMistakes + " hata yaptın, oyun bitti.";

            DialogResult answer = MessageBox.Show(this, message + "\n\nYeni oyun başlatılsın mı?", "Sudoku",
                                                  MessageBoxButtons.YesNo,
                                                  won ? MessageBoxIcon.Information : MessageBoxIcon.Warning);
            if (answer == DialogResult.Yes) StartNewGame();
        }

        // =====================================================================
        //  GÖRÜNÜM GÜNCELLEME
        // =====================================================================

        // Hücrenin yazısını, yazı tipini ve rengini sayının türüne göre ayarlar
        private void ApplyCellText(int r, int c)
        {
            Label cell = cells[r, c];
            cell.Text = board[r, c] == 0 ? "" : board[r, c].ToString();
            cell.Font = kind[r, c] == CellKind.Given ? givenFont : userFont;
            cell.ForeColor = kind[r, c] switch
            {
                CellKind.Correct => T.CorrectFore,
                CellKind.Wrong => T.WrongFore,
                CellKind.Hint => T.HintFore,
                CellKind.Revealed => T.RevealedFore,
                CellKind.Solver => T.SolverFore,
                _ => T.GivenFore,
            };
        }

        // Bir hücrenin normal (efektsiz) arka plan rengi
        private Color ComputeBack(int r, int c)
        {
            Color back = T.CellBack;
            int selValue = (selRow >= 0) ? board[selRow, selCol] : 0;

            if (selRow >= 0)
            {
                bool sameBox = (r / 3 == selRow / 3) && (c / 3 == selCol / 3);
                if (r == selRow || c == selCol || sameBox) back = T.RelatedBack;
                if (selValue != 0 && board[r, c] == selValue) back = T.SameNumberBack;
            }

            if (board[r, c] != 0 && board[r, c] != solution[r, c]) back = T.WrongBack;
            if (r == selRow && c == selCol) back = T.SelectedBack;
            return back;
        }

        // Hücrelerin arka plan renklerini yeniden ayarlar
        private void RefreshColors()
        {
            for (int r = 0; r < 9; r++)
            {
                for (int c = 0; c < 9; c++)
                {
                    if (!flashStart.ContainsKey(r * 9 + c))   // parlayan hücrenin rengini efekt yönetiyor
                        cells[r, c].BackColor = ComputeBack(r, c);
                    cells[r, c].Invalidate();   // notlar yeniden çizilsin
                }
            }

            UpdateNumberPad();
        }

        private void UpdateInfo()
        {
            lblTime.Text = "Süre: " + AppFiles.FormatTime(seconds);
            lblMistakes.Text = "Hata: " + mistakes + " / " + MaxMistakes;
            lblScore.Text = "Puan: " + score;
            btnHint.Text = "İpucu (" + hintsLeft + ")";
            btnHint.Enabled = hintsLeft > 0 && CanPlay;
            btnUndo.Enabled = undoStack.Count > 0 && CanPlay;
            btnNotes.Enabled = CanPlay;
            btnSolve.Enabled = CanPlay;
            btnPause.Text = paused ? "Devam Et" : "Duraklat";
            btnPause.Enabled = !gameOver;
            btnSolver.Text = solving ? "■ Durdur" : "▶ Çözücüyü İzle";
            btnSolver.Enabled = solving || CanPlay;
        }

        // =====================================================================
        //  TEMA (açık / koyu)
        // =====================================================================
        private void ToggleTheme()
        {
            darkTheme = !darkTheme;
            Prefs.SaveDark(darkTheme);
            ApplyTheme();
        }

        private void ApplyTheme()
        {
            T = darkTheme ? SudokuTheme.Dark : SudokuTheme.Light;

            BackColor = T.Back;
            ForeColor = T.Text;
            foreach (Control c in Controls)
                if (c != boardPanel) ThemeHelper.Apply(c, T);

            boardPanel.BackColor = T.Grid;   // hücre aralarından görünen çizgiler
            pauseOverlay.BackColor = T.OverlayBack;
            pauseOverlay.ForeColor = T.OverlayText;
            lblSolverInfo.ForeColor = T.SubText;
            btnTheme.Text = darkTheme ? "Tema: Koyu" : "Tema: Açık";

            UpdateNotesButton();
            for (int r = 0; r < 9; r++)
                for (int c = 0; c < 9; c++)
                    ApplyCellText(r, c);
            RefreshColors();
            ThemeHelper.SetDarkTitleBar(this, darkTheme);
        }

        protected override void OnHandleCreated(EventArgs e)
        {
            base.OnHandleCreated(e);
            ThemeHelper.SetDarkTitleBar(this, darkTheme);
        }

        // =====================================================================
        //  DURAKLAT
        // =====================================================================
        private void TogglePause()
        {
            if (paused) Resume(); else Pause();
        }

        private void Pause()
        {
            if (gameOver || paused || solving) return;
            paused = true;
            gameTimer.Stop();
            pauseOverlay.Visible = true;
            pauseOverlay.BringToFront();   // sayıları gizle (duraklatıp düşünme hilesi olmasın)
            UpdateInfo();
        }

        private void Resume()
        {
            if (!paused) return;
            paused = false;
            pauseOverlay.Visible = false;
            if (!gameOver) gameTimer.Start();
            UpdateInfo();
        }

        // =====================================================================
        //  REKORLAR
        // =====================================================================
        private void ShowRecords()
        {
            bool wasPaused = paused;
            Pause();   // tabloya bakarken süre işlemesin
            using (var form = new RecordsForm(T, cmbDifficulty.SelectedIndex))
                form.ShowDialog(this);
            if (!wasPaused) Resume();
        }

        // =====================================================================
        //  KAYDET / DEVAM ET
        // =====================================================================

        // Program açılınca yarım oyun varsa sor
        private void Form1_Shown(object? sender, EventArgs e)
        {
            ThemeHelper.SetDarkTitleBar(this, darkTheme);
            if (pendingSave == null) return;

            SaveData save = pendingSave;
            pendingSave = null;
            gameTimer.Stop();
            DialogResult answer = MessageBox.Show(this,
                $"Yarım kalmış bir oyunun var.\n\nZorluk: {DifficultyNames[save.Difficulty]}\n" +
                $"Süre: {AppFiles.FormatTime(save.Seconds)}\nHata: {save.Mistakes} / {MaxMistakes}\n\n" +
                "Kaldığın yerden devam etmek ister misin?",
                "Kayıtlı Oyun", MessageBoxButtons.YesNo, MessageBoxIcon.Question);

            if (answer == DialogResult.Yes) LoadGame(save);
            else gameTimer.Start();
        }

        // Program kapanırken oyun devam ediyorsa kaydet
        private void SaveCurrentGame()
        {
            if (!HasProgress())
            {
                if (gameOver) SaveStore.Delete();
                return;
            }

            var data = new SaveData
            {
                Difficulty = cmbDifficulty.SelectedIndex,
                Board = new int[81],
                Solution = new int[81],
                Kinds = new int[81],
                NoteMasks = new int[81],
                Seconds = seconds,
                Mistakes = mistakes,
                Score = score,
                HintsLeft = hintsLeft,
                SavedAt = DateTime.Now,
            };
            for (int i = 0; i < 81; i++)
            {
                int r = i / 9, c = i % 9;
                data.Board[i] = board[r, c];
                data.Solution[i] = solution[r, c];
                data.Kinds[i] = (int)kind[r, c];
                for (int n = 1; n <= 9; n++)
                    if (notes[r, c, n]) data.NoteMasks[i] |= 1 << n;
            }
            SaveStore.Save(data);
        }

        private void LoadGame(SaveData data)
        {
            ResetTransientState();

            suppressDifficultyEvent = true;
            cmbDifficulty.SelectedIndex = data.Difficulty;
            lastDifficultyIndex = data.Difficulty;
            suppressDifficultyEvent = false;

            board = new int[9, 9];
            solution = new int[9, 9];
            kind = new CellKind[9, 9];
            locked = new bool[9, 9];
            notes = new bool[9, 9, 10];
            for (int i = 0; i < 81; i++)
            {
                int r = i / 9, c = i % 9;
                board[r, c] = data.Board[i];
                solution[r, c] = data.Solution[i];
                kind[r, c] = (CellKind)data.Kinds[i];
                locked[r, c] = kind[r, c] is CellKind.Given or CellKind.Correct or CellKind.Hint;
                for (int n = 1; n <= 9; n++)
                    notes[r, c, n] = (data.NoteMasks[i] & (1 << n)) != 0;
                ApplyCellText(r, c);
            }

            seconds = data.Seconds;
            mistakes = data.Mistakes;
            score = data.Score;
            hintsLeft = data.HintsLeft;
            gameOver = false;
            SaveStore.Delete();   // yüklendi, kapanınca yeniden kaydedilecek

            RefreshColors();
            UpdateInfo();
            gameTimer.Start();
        }

        // =====================================================================
        //  NOT MODU
        // =====================================================================
        private void ToggleNotesMode()
        {
            if (!CanPlay) return;
            notesMode = !notesMode;
            UpdateNotesButton();
        }

        private void UpdateNotesButton()
        {
            btnNotes.Text = notesMode ? "✎ Not: Açık" : "✎ Not: Kapalı";
            if (notesMode)
            {
                btnNotes.UseVisualStyleBackColor = false;
                btnNotes.BackColor = T.NotesModeBack;   // açıkken sarı arka plan
            }
            else if (T.IsDark)
            {
                btnNotes.BackColor = T.Control;
            }
            else
            {
                btnNotes.UseVisualStyleBackColor = true;
            }
        }

        private bool HasNotes(int row, int col)
        {
            for (int n = 1; n <= 9; n++)
                if (notes[row, col, n]) return true;
            return false;
        }

        private void ClearNotes(int row, int col)
        {
            for (int n = 1; n <= 9; n++) notes[row, col, n] = false;
        }

        // Bir sayı doğru yerleşince: o hücrenin notları ve aynı satır/sütun/kutudaki
        // aynı sayının notları otomatik silinir
        private void RemoveNotesAfterPlacement(int row, int col, int number)
        {
            ClearNotes(row, col);
            int boxRow = row - row % 3, boxCol = col - col % 3;
            for (int i = 0; i < 9; i++)
            {
                notes[row, i, number] = false;
                notes[i, col, number] = false;
                notes[boxRow + i / 3, boxCol + i % 3, number] = false;
            }
        }

        // Boş hücrede notları 3x3 küçük ızgara halinde çizer (1 sol üstte, 9 sağ altta)
        private void Cell_Paint(object? sender, PaintEventArgs e)
        {
            if (sender is not Label cell) return;
            int index = (int)cell.Tag!;
            int row = index / 9, col = index % 9;
            if (board[row, col] != 0) return;

            int selValue = (selRow >= 0) ? board[selRow, selCol] : 0;
            float w = cell.Width / 3f, h = cell.Height / 3f;

            using var format = new StringFormat { Alignment = StringAlignment.Center, LineAlignment = StringAlignment.Center };
            using var normalBrush = new SolidBrush(T.NoteFore);
            using var highlightBrush = new SolidBrush(T.NoteHighlight);

            for (int n = 1; n <= 9; n++)
            {
                if (!notes[row, col, n]) continue;
                var rect = new RectangleF((n - 1) % 3 * w, (n - 1) / 3 * h, w, h);
                bool highlight = n == selValue;   // seçili sayıyla aynı notlar mavi ve kalın
                e.Graphics.DrawString(n.ToString(), highlight ? noteFontBold : noteFont,
                                      highlight ? highlightBrush : normalBrush, rect, format);
            }
        }

        // =====================================================================
        //  GERİ AL
        // =====================================================================
        private void PushUndo(int row, int col)
        {
            var oldNotes = new bool[10];
            for (int n = 1; n <= 9; n++) oldNotes[n] = notes[row, col, n];
            undoStack.Push(new UndoStep(row, col, board[row, col], oldNotes, kind[row, col]));
        }

        private void Undo()
        {
            if (!CanPlay) return;

            while (undoStack.Count > 0)
            {
                UndoStep step = undoStack.Pop();
                if (locked[step.Row, step.Col]) continue;   // sonradan doğru girilen hücre kalıcıdır

                board[step.Row, step.Col] = step.OldValue;
                kind[step.Row, step.Col] = step.OldKind;
                for (int n = 1; n <= 9; n++) notes[step.Row, step.Col, n] = step.OldNotes[n];
                ApplyCellText(step.Row, step.Col);

                // Geri alınan hücreyi seçili yap ki oyuncu neyin değiştiğini görsün.
                // Not: hata sayısı ve puan geri alınmaz.
                SelectCell(step.Row, step.Col);
                break;
            }
            UpdateInfo();
        }

        // =====================================================================
        //  KALAN SAYI SAYACI
        // =====================================================================

        // Bir sayının tahtada kaç tane daha yerleştirilmesi gerekiyor (yanlış girilenler sayılmaz)
        private int Remaining(int number)
        {
            int placed = 0;
            for (int r = 0; r < 9; r++)
                for (int c = 0; c < 9; c++)
                    if (board[r, c] == number && board[r, c] == solution[r, c]) placed++;
            return 9 - placed;
        }

        private void UpdateNumberPad()
        {
            for (int n = 1; n <= 9; n++)
            {
                Button b = numButtons[n - 1];
                b.Enabled = Remaining(n) > 0;   // 9'u da yerleşen sayı soluklaşır
                b.Invalidate();
            }
        }

        private void DrawRemainingCount(Graphics g, Button b, int number)
        {
            int left = Remaining(number);
            if (left <= 0) return;
            string text = left.ToString();
            SizeF size = g.MeasureString(text, countFont);
            using var brush = new SolidBrush(T.CountFore);
            g.DrawString(text, countFont, brush, b.Width - size.Width - 1, b.Height - size.Height);
        }

        // =====================================================================
        //  TAMAMLANMA EFEKTİ
        // =====================================================================

        // Yeni doğru sayıyla satır, sütun veya 3x3 kutu tamamlandıysa o hücreler dalga gibi parlar
        private void CheckCompletions(int row, int col)
        {
            bool rowDone = true, colDone = true, boxDone = true;
            int boxRow = row - row % 3, boxCol = col - col % 3;
            for (int i = 0; i < 9; i++)
            {
                if (board[row, i] != solution[row, i]) rowDone = false;
                if (board[i, col] != solution[i, col]) colDone = false;
                if (board[boxRow + i / 3, boxCol + i % 3] != solution[boxRow + i / 3, boxCol + i % 3]) boxDone = false;
            }

            // Dalga, sayının girildiği hücreden dışarı doğru yayılır
            for (int i = 0; i < 9; i++)
            {
                if (rowDone) Flash(row, i, Math.Abs(i - col) * 45);
                if (colDone) Flash(i, col, Math.Abs(i - row) * 45);
                if (boxDone) Flash(boxRow + i / 3, boxCol + i % 3, i * 30);
            }
        }

        // Bütün tahta çapraz dalga halinde parlar (kazanınca / çözücü bitince)
        private void FlashAll()
        {
            for (int r = 0; r < 9; r++)
                for (int c = 0; c < 9; c++)
                    Flash(r, c, (r + c) * 35);
        }

        private void Flash(int row, int col, int delayMs)
        {
            int index = row * 9 + col;
            long start = flashClock.ElapsedMilliseconds + delayMs;
            // Aynı hücre hem satırda hem kutuda parlayacaksa erken başlayanı kullan
            if (!flashStart.TryGetValue(index, out long existing) || start < existing)
                flashStart[index] = start;
            if (!flashTimer.Enabled) flashTimer.Start();
        }

        private void UpdateFlashes()
        {
            long now = flashClock.ElapsedMilliseconds;
            foreach (var pair in flashStart.ToList())
            {
                int r = pair.Key / 9, c = pair.Key % 9;
                long t = now - pair.Value;
                if (t < 0) continue;   // sırası henüz gelmedi

                if (t >= FlashDuration)
                {
                    flashStart.Remove(pair.Key);
                    cells[r, c].BackColor = ComputeBack(r, c);
                    continue;
                }

                // Önce hızla parlar (ilk %25), sonra yavaşça normal rengine döner
                double p = (double)t / FlashDuration;
                double k = p < 0.25 ? p / 0.25 : 1 - (p - 0.25) / 0.75;
                cells[r, c].BackColor = Blend(ComputeBack(r, c), T.FlashBack, k);
            }
            if (flashStart.Count == 0) flashTimer.Stop();
        }

        private void ClearFlashes()
        {
            flashStart.Clear();
            flashTimer.Stop();
        }

        private static Color Blend(Color a, Color b, double k)
        {
            k = Math.Clamp(k, 0, 1);
            return Color.FromArgb(
                (int)(a.R + (b.R - a.R) * k),
                (int)(a.G + (b.G - a.G) * k),
                (int)(a.B + (b.B - a.B) * k));
        }

        // =====================================================================
        //  ÇÖZÜCÜ ANİMASYONU (geri izleme / backtracking)
        // =====================================================================
        private void ToggleSolver()
        {
            if (solving) StopSolver();
            else StartSolver();
        }

        private void StartSolver()
        {
            if (!CanPlay) return;
            gameTimer.Stop();
            DialogResult answer = MessageBox.Show(this,
                "Bilgisayar bulmacayı geri izleme (backtracking) algoritmasıyla adım adım çözecek.\n\n" +
                "Sarı: denenen sayı\nKırmızı: çıkmaza girilip geri dönülen hücre\n\n" +
                "Çözücüyü izlersen bu oyun biter. Başlasın mı?",
                "Çözücüyü İzle", MessageBoxButtons.YesNo, MessageBoxIcon.Question);
            if (answer != DialogResult.Yes)
            {
                gameTimer.Start();
                return;
            }
            BeginSolver();
        }

        private void BeginSolver()
        {
            // Başlangıç: verilen ve doğru bulunan sayılar kalır, yanlışlar ve notlar silinir
            ClearFlashes();
            for (int r = 0; r < 9; r++)
            {
                for (int c = 0; c < 9; c++)
                {
                    ClearNotes(r, c);
                    if (!locked[r, c])
                    {
                        board[r, c] = 0;
                        kind[r, c] = CellKind.Empty;
                    }
                    ApplyCellText(r, c);
                }
            }
            selRow = selCol = -1;
            notesMode = false;
            UpdateNotesButton();
            RefreshColors();

            gameTimer.Stop();
            gameOver = true;
            solving = true;
            solverDone = false;
            solverStepCount = 0;
            solverBacktracks = 0;
            solverSteps = SolveSteps(board).GetEnumerator();
            SaveStore.Delete();
            UpdateInfo();
            solverTimer.Start();
        }

        // Klasik geri izleme: ilk boş hücreye 1'den 9'a uygun sayıları sırayla dener.
        // Her deneme ve her geri dönüş bir "adım" olarak dışarı verilir (yield), böylece animasyonla izlenebilir.
        private IEnumerable<SolverStep> SolveSteps(int[,] b)
        {
            int row = -1, col = -1;
            for (int i = 0; i < 81 && row < 0; i++)
                if (b[i / 9, i % 9] == 0) { row = i / 9; col = i % 9; }

            if (row < 0) { solverDone = true; yield break; }   // boş hücre kalmadı: çözüldü

            for (int n = 1; n <= 9; n++)
            {
                if (!SudokuGenerator.IsSafe(b, row, col, n)) continue;

                b[row, col] = n;
                yield return new SolverStep(row, col, n);           // dene

                foreach (var step in SolveSteps(b)) yield return step;
                if (solverDone) yield break;

                b[row, col] = 0;
                yield return new SolverStep(row, col, 0);           // çıkmaz: geri dön
            }
        }

        private void SolverTick()
        {
            if (solverSteps == null) return;
            int count = SolverStepsPerTick[trackSpeed.Value];
            var touched = new HashSet<int>();

            for (int i = 0; i < count; i++)
            {
                if (!solverSteps.MoveNext())
                {
                    FinishSolver(stopped: false);
                    return;
                }
                SolverStep s = solverSteps.Current;
                solverStepCount++;
                if (s.Value == 0) solverBacktracks++;
                touched.Add(s.Row * 9 + s.Col);
            }

            // Hızlı modda bir turda yüzlerce adım olabilir; sadece değişen hücreleri bir kez çiziyoruz
            foreach (int index in touched)
            {
                int r = index / 9, c = index % 9;
                Label cell = cells[r, c];
                cell.Font = userFont;
                if (board[r, c] == 0)
                {
                    cell.Text = "";
                    cell.BackColor = T.SolverBacktrackBack;
                }
                else
                {
                    cell.Text = board[r, c].ToString();
                    cell.ForeColor = T.SolverTryFore;
                    cell.BackColor = T.SolverTryBack;
                }
            }
            lblSolverInfo.Text = $"Adım: {solverStepCount:N0}\nGeri dönüş: {solverBacktracks:N0}";
        }

        // Durdur'a basılırsa çözümü hemen tamamla
        private void StopSolver()
        {
            if (!solving) return;
            for (int r = 0; r < 9; r++)
                for (int c = 0; c < 9; c++)
                    board[r, c] = solution[r, c];
            FinishSolver(stopped: true);
        }

        private void FinishSolver(bool stopped)
        {
            solverTimer.Stop();
            solving = false;
            solverSteps = null;

            for (int r = 0; r < 9; r++)
            {
                for (int c = 0; c < 9; c++)
                {
                    if (!locked[r, c]) kind[r, c] = CellKind.Solver;
                    ApplyCellText(r, c);
                }
            }
            RefreshColors();
            FlashAll();
            lblSolverInfo.Text = stopped
                ? $"Durduruldu\n{solverStepCount:N0} adımdan sonra"
                : $"Çözüldü! {solverStepCount:N0} adım\n{solverBacktracks:N0} geri dönüş";
            UpdateInfo();
        }
    }

    // =========================================================================
    //  SUDOKU ÜRETİCİ: Bulmacayı ve çözümünü oluşturan class
    //  1) Tahtayı kurallara uygun şekilde tamamen doldurur (Solution)
    //  2) Bazı hücreleri boşaltır (Puzzle); her seferinde tek çözüm kaldı mı diye bakar
    // =========================================================================
    public class SudokuGenerator
    {
        private readonly Random rnd = new Random();

        public int[,] Solution { get; private set; } = new int[9, 9];   // Tam çözüm
        public int[,] Puzzle { get; private set; } = new int[9, 9];     // Oyuncuya verilen bulmaca (0 = boş)

        public void Generate(int emptyCells)
        {
            Solution = new int[9, 9];
            FillBoard(Solution);

            Puzzle = (int[,])Solution.Clone();
            RemoveCells(Puzzle, emptyCells);
        }

        // Bir sayı (row, col) hücresine konabilir mi? (satır, sütun, 3x3 kutu kontrolü)
        public static bool IsSafe(int[,] board, int row, int col, int num)
        {
            for (int i = 0; i < 9; i++)
            {
                if (board[row, i] == num) return false;
                if (board[i, col] == num) return false;
            }

            int boxRow = row - row % 3;
            int boxCol = col - col % 3;
            for (int r = boxRow; r < boxRow + 3; r++)
                for (int c = boxCol; c < boxCol + 3; c++)
                    if (board[r, c] == num) return false;

            return true;
        }

        // Backtracking (geri izleme) ile tahtayı rastgele doldurur
        private bool FillBoard(int[,] board)
        {
            for (int row = 0; row < 9; row++)
            {
                for (int col = 0; col < 9; col++)
                {
                    if (board[row, col] != 0) continue;

                    foreach (int num in ShuffledNumbers())
                    {
                        if (IsSafe(board, row, col, num))
                        {
                            board[row, col] = num;
                            if (FillBoard(board)) return true;
                            board[row, col] = 0;   // olmadı, geri al
                        }
                    }
                    return false;   // hiçbir sayı uymadı -> bir önceki adıma dön
                }
            }
            return true;   // tahta doldu
        }

        // Hücreleri rastgele boşaltır; çözüm tek kalmıyorsa hücreyi geri koyar
        private void RemoveCells(int[,] board, int count)
        {
            int[] positions = new int[81];
            for (int i = 0; i < 81; i++) positions[i] = i;
            Shuffle(positions);

            int removed = 0;
            foreach (int pos in positions)
            {
                if (removed >= count) break;

                int row = pos / 9;
                int col = pos % 9;
                int backup = board[row, col];
                board[row, col] = 0;

                if (CountSolutions(board, 2) == 1)
                    removed++;
                else
                    board[row, col] = backup;   // birden fazla çözüm çıktı, geri koy
            }
        }

        // Bulmacanın kaç çözümü olduğunu sayar (limit'e ulaşınca durur)
        private int CountSolutions(int[,] board, int limit)
        {
            for (int row = 0; row < 9; row++)
            {
                for (int col = 0; col < 9; col++)
                {
                    if (board[row, col] != 0) continue;

                    int count = 0;
                    for (int num = 1; num <= 9; num++)
                    {
                        if (IsSafe(board, row, col, num))
                        {
                            board[row, col] = num;
                            count += CountSolutions(board, limit - count);
                            board[row, col] = 0;
                            if (count >= limit) return count;
                        }
                    }
                    return count;
                }
            }
            return 1;   // boş hücre yok = 1 çözüm bulundu
        }

        private int[] ShuffledNumbers()
        {
            int[] numbers = { 1, 2, 3, 4, 5, 6, 7, 8, 9 };
            Shuffle(numbers);
            return numbers;
        }

        // Fisher-Yates karıştırma
        private void Shuffle(int[] array)
        {
            for (int i = array.Length - 1; i > 0; i--)
            {
                int j = rnd.Next(i + 1);
                int temp = array[i];
                array[i] = array[j];
                array[j] = temp;
            }
        }
    }
}
