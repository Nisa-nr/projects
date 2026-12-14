using System;
using System.Collections.Generic;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Text.Json;
using System.Windows.Forms;

namespace SudokuOyunu2
{
    /// <summary>Rekor tablosundaki bir satır.</summary>
    public sealed class RecordEntry
    {
        public string Name { get; set; } = "";
        public int Difficulty { get; set; }   // 0 Kolay, 1 Orta, 2 Zor
        public int Seconds { get; set; }
        public int Score { get; set; }
        public int Mistakes { get; set; }
        public int HintsUsed { get; set; }
        public DateTime Date { get; set; }
    }

    /// <summary>Rekorları %AppData%\SudokuOyunu2\rekorlar.json dosyasında saklar.</summary>
    public static class RecordStore
    {
        public const int MaxPerDifficulty = 10;
        private static string FilePath => AppFiles.PathOf("rekorlar.json");

        public static List<RecordEntry> Load()
        {
            try
            {
                if (!File.Exists(FilePath)) return new List<RecordEntry>();
                return JsonSerializer.Deserialize<List<RecordEntry>>(File.ReadAllText(FilePath)) ?? new List<RecordEntry>();
            }
            catch { return new List<RecordEntry>(); }
        }

        public static void Save(List<RecordEntry> list)
        {
            try
            {
                Directory.CreateDirectory(AppFiles.Folder);
                File.WriteAllText(FilePath, JsonSerializer.Serialize(list, new JsonSerializerOptions { WriteIndented = true }));
            }
            catch { }
        }

        /// <summary>Bir zorluğun rekorları: en kısa süre önce, eşitlikte yüksek puan önce.</summary>
        public static IEnumerable<RecordEntry> Ordered(IEnumerable<RecordEntry> list, int difficulty) =>
            list.Where(r => r.Difficulty == difficulty)
                .OrderBy(r => r.Seconds)
                .ThenByDescending(r => r.Score);

        /// <summary>Bu sonuç tabloda kaçıncı sıraya girer? (1'den başlar, 0 = ilk 10'a giremez)</summary>
        public static int RankOf(List<RecordEntry> list, int difficulty, int seconds, int score)
        {
            int better = Ordered(list, difficulty)
                .Count(r => r.Seconds < seconds || (r.Seconds == seconds && r.Score >= score));
            return better < MaxPerDifficulty ? better + 1 : 0;
        }

        /// <summary>Rekoru ekler, o zorlukta sadece ilk 10'u tutar ve dosyaya yazar.</summary>
        public static void Add(List<RecordEntry> list, RecordEntry entry)
        {
            list.Add(entry);
            var keep = Ordered(list, entry.Difficulty).Take(MaxPerDifficulty).ToHashSet();
            list.RemoveAll(r => r.Difficulty == entry.Difficulty && !keep.Contains(r));
            Save(list);
        }
    }

    /// <summary>Rekor tablosu penceresi.</summary>
    public sealed class RecordsForm : Form
    {
        private static readonly string[] DifficultyNames = { "Kolay", "Orta", "Zor" };

        private readonly SudokuTheme t;
        private readonly RecordEntry? highlight;   // yeni kırılan rekor (vurgulanır)
        private readonly ComboBox cmb = new ComboBox { DropDownStyle = ComboBoxStyle.DropDownList, Location = new Point(80, 12), Width = 110 };
        private readonly ListView list = new ListView
        {
            View = View.Details,
            FullRowSelect = true,
            MultiSelect = false,
            HeaderStyle = ColumnHeaderStyle.Nonclickable,
            OwnerDraw = true,          // başlık satırını temaya göre kendimiz çiziyoruz
            Location = new Point(15, 48),
            Size = new Size(510, 262),
            Font = new Font("Segoe UI", 9.5F),
        };
        private readonly Label lblEmpty = new Label
        {
            Text = "Bu zorlukta henüz rekor yok.\nBir bulmaca çöz, ilk sıraya adını yazdır!",
            TextAlign = ContentAlignment.MiddleCenter,
            Location = new Point(17, 100),
            Size = new Size(506, 100),
        };

        public RecordsForm(SudokuTheme theme, int difficulty, RecordEntry? highlight = null)
        {
            t = theme;
            this.highlight = highlight;

            Text = "Rekor Tablosu";
            FormBorderStyle = FormBorderStyle.FixedDialog;
            MaximizeBox = false;
            MinimizeBox = false;
            ShowInTaskbar = false;
            StartPosition = FormStartPosition.CenterParent;
            Font = new Font("Segoe UI", 10F);
            ClientSize = new Size(540, 362);

            var lblDiff = new Label { Text = "Zorluk:", AutoSize = true, Location = new Point(15, 16) };
            cmb.Items.AddRange(DifficultyNames);
            cmb.SelectedIndex = difficulty;
            cmb.SelectedIndexChanged += (s, e) => Fill();
            ThemeHelper.MakeThemeable(cmb);

            list.Columns.Add("#", 35);
            list.Columns.Add("İsim", 120);
            list.Columns.Add("Süre", 65);
            list.Columns.Add("Puan", 60);
            list.Columns.Add("Hata", 52);
            list.Columns.Add("İpucu", 62);
            list.Columns.Add("Tarih", 108);
            list.DrawColumnHeader += DrawHeader;
            list.DrawItem += (s, e) => e.DrawDefault = true;
            list.DrawSubItem += (s, e) => e.DrawDefault = true;

            var btnClear = new Button { Text = "Bu zorluğun rekorlarını sil", Location = new Point(15, 320), Size = new Size(230, 32) };
            btnClear.Click += (s, e) => ClearRecords();
            var btnClose = new Button { Text = "Kapat", DialogResult = DialogResult.OK, Location = new Point(425, 320), Size = new Size(100, 32) };
            AcceptButton = btnClose;
            CancelButton = btnClose;

            Controls.Add(lblEmpty);
            Controls.Add(lblDiff);
            Controls.Add(cmb);
            Controls.Add(list);
            Controls.Add(btnClear);
            Controls.Add(btnClose);

            ThemeHelper.Apply(this, t);
            lblEmpty.BackColor = list.BackColor;
            lblEmpty.ForeColor = t.SubText;
            Shown += (s, e) => ThemeHelper.SetDarkTitleBar(this, t.IsDark);

            Fill();
        }

        private void Fill()
        {
            list.Items.Clear();
            int rank = 0;
            foreach (var r in RecordStore.Ordered(RecordStore.Load(), cmb.SelectedIndex))
            {
                rank++;
                var item = new ListViewItem(new[]
                {
                    rank.ToString(), r.Name, AppFiles.FormatTime(r.Seconds), r.Score.ToString(),
                    r.Mistakes.ToString(), r.HintsUsed.ToString(), r.Date.ToString("dd.MM.yyyy"),
                });
                if (highlight != null && r.Name == highlight.Name && r.Date == highlight.Date)
                {
                    item.BackColor = t.FlashBack;
                    item.Font = new Font(list.Font, FontStyle.Bold);
                }
                list.Items.Add(item);
            }
            lblEmpty.Visible = list.Items.Count == 0;
            if (lblEmpty.Visible) lblEmpty.BringToFront();
        }

        private void ClearRecords()
        {
            string diff = DifficultyNames[cmb.SelectedIndex];
            if (MessageBox.Show(this, $"{diff} zorluğundaki tüm rekorlar silinsin mi?\nBu işlem geri alınamaz.", "Rekorları Sil",
                                MessageBoxButtons.YesNo, MessageBoxIcon.Warning) != DialogResult.Yes)
                return;
            var all = RecordStore.Load();
            all.RemoveAll(r => r.Difficulty == cmb.SelectedIndex);
            RecordStore.Save(all);
            Fill();
        }

        private void DrawHeader(object? sender, DrawListViewColumnHeaderEventArgs e)
        {
            Color back = t.IsDark ? t.Control : SystemColors.Control;
            Color line = t.IsDark ? t.ControlBorder : SystemColors.ControlDark;
            using (var b = new SolidBrush(back)) e.Graphics.FillRectangle(b, e.Bounds);
            using (var p = new Pen(line))
            {
                e.Graphics.DrawLine(p, e.Bounds.Right - 1, e.Bounds.Top, e.Bounds.Right - 1, e.Bounds.Bottom);
                e.Graphics.DrawLine(p, e.Bounds.Left, e.Bounds.Bottom - 1, e.Bounds.Right, e.Bounds.Bottom - 1);
            }
            var rect = Rectangle.Inflate(e.Bounds, -4, 0);
            TextRenderer.DrawText(e.Graphics, e.Header?.Text, list.Font, rect, t.IsDark ? t.Text : SystemColors.ControlText,
                                  TextFormatFlags.VerticalCenter | TextFormatFlags.Left | TextFormatFlags.EndEllipsis);
        }
    }

    /// <summary>Basit "adını yaz" penceresi.</summary>
    public static class NameDialog
    {
        /// <summary>Kullanıcı vazgeçerse null döner.</summary>
        public static string? Ask(IWin32Window owner, string message, string defaultName, SudokuTheme t)
        {
            using var form = new Form
            {
                Text = "Yeni Rekor!",
                FormBorderStyle = FormBorderStyle.FixedDialog,
                MaximizeBox = false,
                MinimizeBox = false,
                ShowInTaskbar = false,
                StartPosition = FormStartPosition.CenterParent,
                Font = new Font("Segoe UI", 10F),
                ClientSize = new Size(360, 160),
            };
            var lbl = new Label { Text = message, Location = new Point(15, 12), Size = new Size(330, 54) };
            var txt = new TextBox { Text = defaultName, Location = new Point(15, 72), Width = 330, MaxLength = 20 };
            var ok = new Button { Text = "Kaydet", DialogResult = DialogResult.OK, Location = new Point(155, 115), Size = new Size(92, 32) };
            var cancel = new Button { Text = "Vazgeç", DialogResult = DialogResult.Cancel, Location = new Point(253, 115), Size = new Size(92, 32) };
            form.AcceptButton = ok;
            form.CancelButton = cancel;
            form.Controls.AddRange(new Control[] { lbl, txt, ok, cancel });
            ThemeHelper.Apply(form, t);
            form.Shown += (s, e) =>
            {
                ThemeHelper.SetDarkTitleBar(form, t.IsDark);
                txt.SelectAll();
                txt.Focus();
            };

            if (form.ShowDialog(owner) != DialogResult.OK) return null;
            string name = txt.Text.Trim();
            return name.Length == 0 ? "Oyuncu" : name;
        }
    }
}
