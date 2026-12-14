using System.Diagnostics;
using System.Drawing.Drawing2D;
using System.Runtime.InteropServices;

namespace Sehir_Oyunu;

/// <summary>Oyun modları (açılır listedeki sırayla aynı).</summary>
public enum GameMode { Klasik, Plaka, Ters, Calisma }

public sealed class MainForm : Form
{
    private const int MaxLives = 3;
    private const int SecondsPerQuestion = 60;
    private const int MaxScore = 100;
    private const string AllRegions = "Tüm Türkiye";

    private static readonly string[] ModeNames =
        { "Klasik (il adı)", "Plaka modu", "Ters mod (şık seç)", "Çalışma modu" };

    // ---------------- Arayüz ----------------
    // PictureBox kendiliğinden çift tamponludur, çizim sırasında titremez
    private readonly PictureBox _map = new() { Dock = DockStyle.Fill };

    private readonly ComboBox _cmbMode = new() { DropDownStyle = ComboBoxStyle.DropDownList, Width = 170 };
    private readonly ComboBox _cmbRegion = new() { DropDownStyle = ComboBoxStyle.DropDownList, Width = 170 };
    private readonly ComboBox _cmbTheme = new() { DropDownStyle = ComboBoxStyle.DropDownList, Width = 100 };
    private readonly Button _btnNew = new() { Text = "Yeni Oyun", AutoSize = true };

    private readonly Label _lblQuestion = new() { AutoSize = true, Font = new Font("Segoe UI", 18, FontStyle.Bold) };
    private readonly Label _lblLives = new() { AutoSize = true, Font = new Font("Segoe UI", 14, FontStyle.Bold) };
    private readonly Label _lblScore = new() { AutoSize = true, Font = new Font("Segoe UI", 12, FontStyle.Bold) };
    private readonly Label _lblTime = new() { AutoSize = true, Font = new Font("Segoe UI", 12, FontStyle.Bold) };
    private readonly Label _lblStatus = new() { AutoSize = true, Font = new Font("Segoe UI", 11) };
    private readonly TimeBar _timeBar = new() { Width = 220, Height = 12 };
    private readonly FlowLayoutPanel _timeBox = new() { AutoSize = true, FlowDirection = FlowDirection.TopDown };

    // Ters mod: haritanın altında 4 şık
    private readonly TableLayoutPanel _choicePanel = new()
    {
        Dock = DockStyle.Bottom, Height = 64, ColumnCount = 4, RowCount = 1,
        Padding = new Padding(10, 6, 10, 6), Visible = false,
    };
    private readonly Button[] _choiceButtons = new Button[4];

    private readonly System.Windows.Forms.Timer _timer = new() { Interval = 100 };

    // ---------------- Veri ve oyun durumu ----------------
    private List<Province> _provinces = new();
    private List<Province> _pool = new();                 // seçili bölgedeki iller
    private HashSet<Province> _poolSet = new();
    private readonly Dictionary<Province, GraphicsPath> _paths = new();
    private readonly Queue<Province> _questions = new();
    private Province? _current;
    private Province? _hover;
    private Point _mousePos;
    private GameMode _mode = GameMode.Klasik;
    private int _lives, _correct, _wrong;
    private bool _gameOver = true;
    private readonly Stopwatch _questionClock = new();
    private int _blinkTick;
    private bool _blinkOn;

    // Tema
    private Theme _theme = Theme.Light;
    private bool _dark;
    private static readonly string PrefFile = Path.Combine(
        Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData), "Sehir_Oyunu", "tema.txt");

    // Projeksiyon (boylam/enlem -> ekran)
    private double _minX, _maxY, _scale, _offX, _offY, _cosLat, _projW, _projH;

    public MainForm()
    {
        Text = "Türkiye Haritası - Şehir Bulma Oyunu";
        ClientSize = new Size(1280, 800);
        MinimumSize = new Size(950, 600);
        StartPosition = FormStartPosition.CenterScreen;
        Font = new Font("Segoe UI", 10);

        // --- 1. satır: ayarlar ---
        _cmbMode.Items.AddRange(ModeNames);
        _cmbMode.SelectedIndex = 0;
        _cmbRegion.Items.Add(AllRegions);
        _cmbRegion.Items.AddRange(ProvinceInfo.Regions);
        _cmbRegion.SelectedIndex = 0;
        _cmbTheme.Items.AddRange(new object[] { "Açık", "Koyu" });
        _dark = LoadDarkPref();
        _cmbTheme.SelectedIndex = _dark ? 1 : 0;

        foreach (var cb in new[] { _cmbMode, _cmbRegion, _cmbTheme }) cb.Margin = new Padding(0, 3, 10, 0);
        _btnNew.Margin = new Padding(14, 1, 0, 0);
        _btnNew.Padding = new Padding(8, 0, 8, 0);

        var settingsBar = new FlowLayoutPanel { Dock = DockStyle.Top, AutoSize = true, Padding = new Padding(10, 8, 10, 0) };
        settingsBar.Controls.AddRange(new Control[]
        {
            Caption("Mod:"), _cmbMode, Caption("Bölge:"), _cmbRegion, Caption("Tema:"), _cmbTheme, _btnNew,
        });

        // --- 2. satır: soru, hak, skor, süre ---
        _timeBox.Margin = new Padding(20, 2, 0, 0);
        _timeBox.Controls.Add(_lblTime);
        _timeBox.Controls.Add(_timeBar);
        _lblQuestion.Margin = new Padding(0, 0, 30, 0);
        _lblLives.Margin = new Padding(10, 6, 10, 0);
        _lblScore.Margin = new Padding(10, 8, 10, 0);

        var hudBar = new FlowLayoutPanel { Dock = DockStyle.Top, AutoSize = true, Padding = new Padding(10, 6, 10, 4) };
        hudBar.Controls.AddRange(new Control[] { _lblQuestion, _lblLives, _lblScore, _timeBox });

        // --- Ters mod şıkları ---
        for (int i = 0; i < 4; i++)
        {
            _choicePanel.ColumnStyles.Add(new ColumnStyle(SizeType.Percent, 25));
            var b = new Button
            {
                Dock = DockStyle.Fill,
                Margin = new Padding(6, 0, 6, 0),
                Font = new Font("Segoe UI", 13, FontStyle.Bold),
                TabStop = false,
            };
            b.Click += (_, _) => AnswerChoice(b.Tag as Province);
            _choiceButtons[i] = b;
            _choicePanel.Controls.Add(b, i, 0);
        }

        // --- Alt durum satırı ---
        var statusBar = new Panel { Dock = DockStyle.Bottom, Height = 30, Padding = new Padding(10, 5, 10, 0) };
        statusBar.Controls.Add(_lblStatus);

        // Yerleşim sırası: en son eklenen en dışta durur
        Controls.Add(_map);
        Controls.Add(_choicePanel);
        Controls.Add(statusBar);
        Controls.Add(hudBar);
        Controls.Add(settingsBar);

        _map.Paint += Map_Paint;
        _map.Resize += (_, _) => RebuildPaths();
        _map.MouseClick += Map_MouseClick;
        _map.MouseMove += Map_MouseMove;
        _map.MouseLeave += (_, _) => { _hover = null; _map.Invalidate(); };
        _btnNew.Click += (_, _) => StartGame();
        _cmbMode.SelectedIndexChanged += (_, _) => StartGame();
        _cmbRegion.SelectedIndexChanged += (_, _) => StartGame();
        _cmbTheme.SelectedIndexChanged += (_, _) =>
        {
            _dark = _cmbTheme.SelectedIndex == 1;
            SaveDarkPref(_dark);
            ApplyTheme();
        };
        _timer.Tick += Timer_Tick;

        _lblQuestion.Text = "Harita yükleniyor...";
        ApplyTheme();
        UpdateHud();
        Load += MainForm_Load;
    }

    private static Label Caption(string text) =>
        new() { Text = text, AutoSize = true, Margin = new Padding(0, 6, 4, 0) };

    private async void MainForm_Load(object? sender, EventArgs e)
    {
        try
        {
            _provinces = await GeoDataLoader.LoadAsync();
            StartGame();
        }
        catch (Exception ex)
        {
            _lblQuestion.Text = "Harita yüklenemedi";
            MessageBox.Show(this, ex.Message, "Hata", MessageBoxButtons.OK, MessageBoxIcon.Error);
        }
    }

    // ======================================================================
    //  OYUN AKIŞI
    // ======================================================================

    private void StartGame()
    {
        if (_provinces.Count == 0) return;

        _mode = (GameMode)_cmbMode.SelectedIndex;
        string region = _cmbRegion.SelectedItem as string ?? AllRegions;

        // Bölge modu: sadece seçili bölgenin illeri sorulur, harita o bölgeye yakınlaşır
        _pool = region == AllRegions
            ? _provinces.ToList()
            : _provinces.Where(p => p.Region == region).ToList();
        _poolSet = _pool.ToHashSet();

        foreach (var p in _provinces) p.State = ProvinceState.Unanswered;
        _questions.Clear();
        _current = null;
        _hover = null;
        _lives = MaxLives;
        _correct = _wrong = 0;

        bool study = _mode == GameMode.Calisma;
        _choicePanel.Visible = _mode == GameMode.Ters;
        _lblLives.Visible = _lblScore.Visible = _timeBox.Visible = !study;

        ComputeProjection(_pool);
        RebuildPaths();

        if (study)
        {
            _gameOver = true;
            _timer.Stop();
            _questionClock.Reset();
            _lblQuestion.Text = region == AllRegions ? "Çalışma Modu" : $"Çalışma Modu: {region}";
            _lblStatus.Text = "Bir ilin üzerine gelince adı, plakası ve bölgesi görünür. Süre ve puan yok, rahatça çalış.";
            UpdateHud();
            _map.Invalidate();
            return;
        }

        foreach (var p in _pool.OrderBy(_ => Random.Shared.Next()))
            _questions.Enqueue(p);

        _gameOver = false;
        _lblStatus.Text = _mode switch
        {
            GameMode.Plaka => "Plaka kodu verilen ili haritada bul ve tıkla.",
            GameMode.Ters => "Haritada yanıp sönen ilin adını alttaki şıklardan seç (1-4 tuşları da çalışır).",
            _ => "Sorulan şehrin sınırları içinde herhangi bir yere tıkla.",
        };
        NextQuestion();
    }

    private void NextQuestion()
    {
        if (_questions.Count == 0)
        {
            EndGame("Tebrikler, tüm iller soruldu!");
            return;
        }
        _current = _questions.Dequeue();
        _questionClock.Restart();
        _blinkTick = 0;
        _blinkOn = true;
        _timer.Start();
        if (_mode == GameMode.Ters) SetupChoices();
        UpdateHud();
        _map.Invalidate();
    }

    private void EndGame(string reason)
    {
        _gameOver = true;
        _timer.Stop();
        _questionClock.Stop();
        _current = null;
        foreach (var b in _choiceButtons) b.Enabled = false;
        UpdateHud();
        _lblQuestion.Text = "Oyun bitti";
        _map.Invalidate();

        MessageBox.Show(this,
            $"{reason}\n\nDoğru: {_correct}\nYanlış: {_wrong}\n\nToplam skor: {Score} / {MaxScore}",
            "Oyun Bitti", MessageBoxButtons.OK, MessageBoxIcon.Information);
    }

    /// <summary>Seçili bölgedeki tüm iller doğru bilinirse tam 100 puan.</summary>
    private int Score => _pool.Count == 0 ? 0
        : (int)Math.Round(_correct * (double)MaxScore / _pool.Count);

    private void Timer_Tick(object? sender, EventArgs e)
    {
        // Ters modda sorulan il 400 ms'de bir yanıp söner
        if (_mode == GameMode.Ters && ++_blinkTick % 4 == 0)
        {
            _blinkOn = !_blinkOn;
            _map.Invalidate();
        }

        double remaining = SecondsPerQuestion - _questionClock.Elapsed.TotalSeconds;
        if (remaining <= 0)
        {
            _timeBar.Value = 0;
            string name = _current?.Name ?? "";
            if (_current != null) _current.State = ProvinceState.Wrong; // nerede olduğunu göster
            EndGame($"Süre doldu! Sorulan il: {name}");
            return;
        }
        _timeBar.Value = remaining / SecondsPerQuestion;
        _lblTime.Text = $"Süre: {Math.Ceiling(remaining):0} sn";
        _lblTime.ForeColor = remaining <= 10 ? _theme.Danger : _theme.Text;
    }

    // --- Cevaplama (tüm modlarda ortak) ---

    private void AnswerCorrect()
    {
        var c = _current!;
        c.State = ProvinceState.Correct;
        _correct++;
        _lblStatus.Text = _mode == GameMode.Plaka ? $"Doğru! {c.Plate:00} → {c.Name}" : $"Doğru! {c.Name}";
        NextQuestion();
    }

    private void AnswerWrong(string message)
    {
        _current!.State = ProvinceState.Wrong;
        _wrong++;
        _lives--;
        _lblStatus.Text = message;
        if (_lives <= 0)
            EndGame("Hakkın kalmadı!");
        else
            NextQuestion();
    }

    // Klasik ve plaka modu: haritaya tıklayarak cevap
    private void Map_MouseClick(object? sender, MouseEventArgs e)
    {
        if (e.Button != MouseButtons.Left) return;

        if (_mode == GameMode.Calisma)
        {
            var p = FindProvinceAt(e.Location, poolOnly: true);
            if (p != null) _lblStatus.Text = $"{p.Name}  •  Plaka: {p.Plate:00}  •  {p.Region} Bölgesi";
            return;
        }

        if (_gameOver || _current == null || _mode == GameMode.Ters) return;

        // Sınır çizgisi üzerindeki ince çakışmalarda sorulan il önceliklidir
        var clicked = _current.Contains(ToGeo(e.Location)) ? _current : FindProvinceAt(e.Location, poolOnly: false);
        if (clicked == null) return; // denize / harita dışına tıklama sayılmaz

        if (!_poolSet.Contains(clicked))
        {
            _lblStatus.Text = $"{clicked.Name} seçili bölgede değil, bölge içinden bir il seç.";
            return;
        }
        if (clicked.State != ProvinceState.Unanswered)
        {
            _lblStatus.Text = $"{clicked.Name} zaten soruldu, başka bir yere tıkla.";
            return;
        }

        if (clicked == _current)
            AnswerCorrect();
        else if (_mode == GameMode.Plaka)
            AnswerWrong($"Yanlış! Tıkladığın: {clicked.Name} ({clicked.Plate:00}) — " +
                        $"{_current.Plate:00} plakalı il {_current.Name}, kırmızı ile gösterildi.");
        else
            AnswerWrong($"Yanlış! Tıkladığın: {clicked.Name} — {_current.Name} kırmızı ile gösterildi.");
    }

    // Ters mod: 1 doğru + 3 rastgele yanlış şık
    private void SetupChoices()
    {
        var source = _pool.Count >= 4 ? _pool : _provinces;
        var options = source.Where(p => p != _current)
                            .OrderBy(_ => Random.Shared.Next())
                            .Take(3)
                            .Append(_current!)
                            .OrderBy(_ => Random.Shared.Next())
                            .ToList();

        for (int i = 0; i < _choiceButtons.Length; i++)
        {
            _choiceButtons[i].Text = $"{i + 1})  {options[i].Name}";
            _choiceButtons[i].Tag = options[i];
            _choiceButtons[i].Enabled = true;
        }
    }

    private void AnswerChoice(Province? chosen)
    {
        if (_gameOver || _mode != GameMode.Ters || _current == null || chosen == null) return;

        if (chosen == _current)
            AnswerCorrect();
        else
            AnswerWrong($"Yanlış! Seçtiğin: {chosen.Name} — yanıp sönen il {_current.Name} idi.");
    }

    // Ters modda 1-4 tuşlarıyla şık seçme
    protected override bool ProcessCmdKey(ref Message msg, Keys keyData)
    {
        if (_mode == GameMode.Ters && !_gameOver)
        {
            int index = keyData switch
            {
                >= Keys.D1 and <= Keys.D4 => keyData - Keys.D1,
                >= Keys.NumPad1 and <= Keys.NumPad4 => keyData - Keys.NumPad1,
                _ => -1,
            };
            if (index >= 0)
            {
                AnswerChoice(_choiceButtons[index].Tag as Province);
                return true;
            }
        }
        return base.ProcessCmdKey(ref msg, keyData);
    }

    private void UpdateHud()
    {
        if (_current != null)
        {
            _lblQuestion.Text = _mode switch
            {
                GameMode.Plaka => $"Bul: {_current.Plate:00} plakalı il",
                GameMode.Ters => "Yanıp sönen il hangisi?",
                _ => $"Bul: {_current.Name}",
            };
        }
        int lives = Math.Max(_lives, 0);
        _lblLives.Text = "Hak: " + new string('♥', lives) + new string('♡', MaxLives - lives);
        _lblScore.Text = $"Skor: {Score} / {MaxScore}   (Doğru {_correct} · Yanlış {_wrong} · " +
                         $"Kalan {_questions.Count + (_current != null ? 1 : 0)})";
        if (_gameOver)
        {
            _lblTime.Text = "Süre: -";
            _lblTime.ForeColor = _theme.Text;
            _timeBar.Value = 0;
        }
    }

    // ======================================================================
    //  TEMA (açık / koyu)
    // ======================================================================

    private void ApplyTheme()
    {
        _theme = _dark ? Theme.Dark : Theme.Light;
        var t = _theme;

        BackColor = t.Back;
        ForeColor = t.Text;
        _map.BackColor = t.Sea;
        ApplyThemeTo(Controls, t);

        _lblLives.ForeColor = t.Danger;
        _lblStatus.ForeColor = t.SubText;
        _timeBar.TrackColor = t.Track;
        _timeBar.FillColor = t.TimeFill;
        _timeBar.WarnColor = t.Danger;
        _timeBar.Invalidate();

        SetDarkTitleBar(_dark);
        _map.Invalidate();
    }

    private static void ApplyThemeTo(Control.ControlCollection controls, Theme t)
    {
        foreach (Control c in controls)
        {
            switch (c)
            {
                case PictureBox:
                case TimeBar:
                    break;
                case Button b:
                    b.FlatStyle = FlatStyle.Flat;
                    b.BackColor = t.Control;
                    b.ForeColor = t.Text;
                    b.FlatAppearance.BorderColor = t.ControlBorder;
                    b.FlatAppearance.MouseOverBackColor = t.ControlHover;
                    break;
                case ComboBox cb:
                    cb.FlatStyle = FlatStyle.Flat;
                    cb.BackColor = t.Control;
                    cb.ForeColor = t.Text;
                    break;
                default:
                    c.BackColor = t.Back;
                    c.ForeColor = t.Text;
                    break;
            }
            if (c.HasChildren) ApplyThemeTo(c.Controls, t);
        }
    }

    // Windows 10/11'de pencerenin başlık çubuğunu da koyu yapar
    [DllImport("dwmapi.dll")]
    private static extern int DwmSetWindowAttribute(IntPtr hwnd, int attribute, ref int value, int size);
    private const int DWMWA_USE_IMMERSIVE_DARK_MODE = 20;

    private void SetDarkTitleBar(bool dark)
    {
        if (!IsHandleCreated) return;
        int value = dark ? 1 : 0;
        try { DwmSetWindowAttribute(Handle, DWMWA_USE_IMMERSIVE_DARK_MODE, ref value, sizeof(int)); }
        catch { /* eski Windows sürümlerinde desteklenmez */ }
    }

    protected override void OnHandleCreated(EventArgs e)
    {
        base.OnHandleCreated(e);
        SetDarkTitleBar(_dark);
    }

    // Kullanıcının tema seçimi bir sonraki açılışta hatırlanır
    private static bool LoadDarkPref()
    {
        try { return File.Exists(PrefFile) && File.ReadAllText(PrefFile).Trim() == "dark"; }
        catch { return false; }
    }

    private static void SaveDarkPref(bool dark)
    {
        try
        {
            Directory.CreateDirectory(Path.GetDirectoryName(PrefFile)!);
            File.WriteAllText(PrefFile, dark ? "dark" : "light");
        }
        catch { /* kaydedilemezse önemli değil */ }
    }

    // ======================================================================
    //  HARİTA / PROJEKSİYON
    // ======================================================================

    /// <summary>Haritayı verilen illerin (tüm Türkiye ya da bir bölge) sınırlarına sığdırır.</summary>
    private void ComputeProjection(IReadOnlyCollection<Province> set)
    {
        if (set.Count == 0) return;
        double minLon = set.Min(p => p.MinLon), maxLon = set.Max(p => p.MaxLon);
        double minLat = set.Min(p => p.MinLat), maxLat = set.Max(p => p.MaxLat);
        // Basit eşdikdörtgen projeksiyon; boylam, orta enlemin kosinüsü ile ölçeklenir
        _cosLat = Math.Cos((minLat + maxLat) / 2 * Math.PI / 180);
        _minX = minLon * _cosLat;
        _maxY = maxLat;
        _projW = (maxLon - minLon) * _cosLat;
        _projH = maxLat - minLat;
    }

    private void FitToPanel()
    {
        const int margin = 15;
        double w = Math.Max(1, _map.ClientSize.Width - 2 * margin);
        double h = Math.Max(1, _map.ClientSize.Height - 2 * margin);
        _scale = Math.Min(w / _projW, h / _projH);
        _offX = margin + (w - _projW * _scale) / 2;
        _offY = margin + (h - _projH * _scale) / 2;
    }

    private PointF ToScreen(GeoPoint g) => new(
        (float)(_offX + (g.Lon * _cosLat - _minX) * _scale),
        (float)(_offY + (_maxY - g.Lat) * _scale));

    private GeoPoint ToGeo(Point s) => new(
        ((s.X - _offX) / _scale + _minX) / _cosLat,
        _maxY - (s.Y - _offY) / _scale);

    private void RebuildPaths()
    {
        if (_provinces.Count == 0 || _projW <= 0) return;
        FitToPanel();

        foreach (var path in _paths.Values) path.Dispose();
        _paths.Clear();

        foreach (var p in _provinces)
        {
            var path = new GraphicsPath(FillMode.Alternate); // delikler boş kalır
            foreach (var poly in p.Polygons)
                foreach (var ring in poly.Rings)
                    path.AddPolygon(ring.Select(ToScreen).ToArray());
            _paths[p] = path;
        }
        _map.Invalidate();
    }

    /// <summary>
    /// Tıklanan ekran noktasını boylam/enlem'e çevirip hangi ilin gerçek
    /// sınır poligonunun içinde kaldığını hesaplar.
    /// </summary>
    private Province? FindProvinceAt(Point screen, bool poolOnly)
    {
        if (_scale <= 0) return null;
        var g = ToGeo(screen);
        return (poolOnly ? _pool : _provinces).FirstOrDefault(p => p.Contains(g));
    }

    private void Map_MouseMove(object? sender, MouseEventArgs e)
    {
        _mousePos = e.Location;
        bool hoverEnabled = _mode == GameMode.Calisma || (!_gameOver && _mode != GameMode.Ters);
        var p = hoverEnabled ? FindProvinceAt(e.Location, poolOnly: true) : null;

        if (p != _hover)
        {
            _hover = p;
            _map.Cursor = p != null ? Cursors.Hand : Cursors.Default;
            _map.Invalidate();
        }
        else if (_mode == GameMode.Calisma && p != null)
        {
            _map.Invalidate(); // bilgi kutusu fareyi takip etsin
        }
    }

    private void Map_Paint(object? sender, PaintEventArgs e)
    {
        var g = e.Graphics;
        var t = _theme;
        g.SmoothingMode = SmoothingMode.AntiAlias;
        g.TextRenderingHint = System.Drawing.Text.TextRenderingHint.ClearTypeGridFit;

        using var fillLand = new SolidBrush(t.Land);
        using var fillHover = new SolidBrush(t.LandHover);
        using var fillOutside = new SolidBrush(t.LandOutside);
        using var fillCorrect = new SolidBrush(t.Correct);
        using var fillWrong = new SolidBrush(t.Wrong);
        using var fillAccent = new SolidBrush(t.Accent);
        using var border = new Pen(t.Border, 1f);
        using var labelFont = new Font("Segoe UI", 7.5f, FontStyle.Bold);
        using var studyFont = new Font("Segoe UI", 7f);
        using var labelBrush = new SolidBrush(t.LabelText);
        using var center = new StringFormat { Alignment = StringAlignment.Center, LineAlignment = StringAlignment.Center };

        bool blinkCurrent = _mode == GameMode.Ters && !_gameOver && _current != null;

        foreach (var p in _provinces)
        {
            if (!_paths.TryGetValue(p, out var path)) continue;
            Brush b;
            if (!_poolSet.Contains(p)) b = fillOutside;               // bölge dışı: soluk
            else if (blinkCurrent && p == _current) b = _blinkOn ? fillAccent : fillLand;
            else b = p.State switch
            {
                ProvinceState.Correct => fillCorrect,
                ProvinceState.Wrong => fillWrong,
                _ => p == _hover ? fillHover : fillLand,
            };
            g.FillPath(b, path);
            g.DrawPath(border, path);
        }

        // Ters mod: küçük iller de görünsün diye sorulan ilin etrafına halka
        if (blinkCurrent)
        {
            var c = ToScreen(_current!.LabelPoint);
            using var ring = new Pen(t.Accent, 3f);
            g.DrawEllipse(ring, c.X - 22, c.Y - 22, 44, 44);
        }

        // İl adları: cevaplananlar her modda, çalışma modunda hepsi
        foreach (var p in _pool)
        {
            var pt = ToScreen(p.LabelPoint);
            if (p.State != ProvinceState.Unanswered)
            {
                string text = _mode == GameMode.Plaka ? $"{p.Name}\n{p.Plate:00}" : p.Name;
                g.DrawString(text, labelFont, Brushes.White, pt, center);
            }
            else if (_mode == GameMode.Calisma)
            {
                g.DrawString(p.Name, studyFont, labelBrush, pt, center);
            }
        }

        if (_mode == GameMode.Calisma && _hover != null)
            DrawInfoBox(g, _hover);
    }

    /// <summary>Çalışma modunda fare yanında il bilgi kutusu.</summary>
    private void DrawInfoBox(Graphics g, Province p)
    {
        var t = _theme;
        using var titleFont = new Font("Segoe UI", 12, FontStyle.Bold);
        using var bodyFont = new Font("Segoe UI", 10);
        string body = $"Plaka: {p.Plate:00}\nBölge: {p.Region}";

        SizeF titleSize = g.MeasureString(p.Name, titleFont);
        SizeF bodySize = g.MeasureString(body, bodyFont);
        float w = Math.Max(titleSize.Width, bodySize.Width) + 20;
        float h = titleSize.Height + bodySize.Height + 14;

        // Kutu fareyi takip eder ama harita dışına taşmaz
        float x = Math.Min(_mousePos.X + 18, _map.ClientSize.Width - w - 4);
        float y = Math.Min(_mousePos.Y + 18, _map.ClientSize.Height - h - 4);
        var rect = new RectangleF(Math.Max(4, x), Math.Max(4, y), w, h);

        using var path = RoundedRect(rect, 8);
        using var back = new SolidBrush(Color.FromArgb(235, t.InfoBack));
        using var pen = new Pen(t.ControlBorder);
        using var text = new SolidBrush(t.Text);
        using var sub = new SolidBrush(t.SubText);
        g.FillPath(back, path);
        g.DrawPath(pen, path);
        g.DrawString(p.Name, titleFont, text, rect.X + 10, rect.Y + 6);
        g.DrawString(body, bodyFont, sub, rect.X + 10, rect.Y + 6 + titleSize.Height);
    }

    private static GraphicsPath RoundedRect(RectangleF r, float radius)
    {
        float d = radius * 2;
        var path = new GraphicsPath();
        path.AddArc(r.X, r.Y, d, d, 180, 90);
        path.AddArc(r.Right - d, r.Y, d, d, 270, 90);
        path.AddArc(r.Right - d, r.Bottom - d, d, d, 0, 90);
        path.AddArc(r.X, r.Bottom - d, d, d, 90, 90);
        path.CloseFigure();
        return path;
    }

    protected override void OnFormClosed(FormClosedEventArgs e)
    {
        _timer.Stop();
        foreach (var path in _paths.Values) path.Dispose();
        base.OnFormClosed(e);
    }
}
