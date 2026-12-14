using System;
using System.Drawing;
using System.Runtime.InteropServices;
using System.Windows.Forms;

namespace SudokuOyunu2
{
    /// <summary>Açık / koyu tema renk paleti.</summary>
    public sealed class SudokuTheme
    {
        public bool IsDark { get; init; }

        // Pencere
        public Color Back { get; init; }
        public Color Text { get; init; }
        public Color SubText { get; init; }

        // Tahta
        public Color Grid { get; init; }             // hücre aralarındaki çizgiler
        public Color CellBack { get; init; }
        public Color RelatedBack { get; init; }      // seçili hücreyle aynı satır/sütun/kutu
        public Color SelectedBack { get; init; }
        public Color SameNumberBack { get; init; }
        public Color WrongBack { get; init; }

        // Sayı renkleri
        public Color GivenFore { get; init; }        // başta verilen
        public Color CorrectFore { get; init; }      // doğru girilen
        public Color WrongFore { get; init; }        // yanlış girilen
        public Color HintFore { get; init; }         // ipucu
        public Color RevealedFore { get; init; }     // "Çözümü Göster"
        public Color SolverFore { get; init; }       // çözücünün bulduğu

        // Notlar ve sayaç
        public Color NoteFore { get; init; }
        public Color NoteHighlight { get; init; }
        public Color NotesModeBack { get; init; }
        public Color CountFore { get; init; }

        // Butonlar (koyu temada)
        public Color Control { get; init; }
        public Color ControlHover { get; init; }
        public Color ControlBorder { get; init; }

        // Efektler
        public Color FlashBack { get; init; }            // tamamlanma parlaması
        public Color SolverTryBack { get; init; }        // çözücünün denediği hücre
        public Color SolverTryFore { get; init; }
        public Color SolverBacktrackBack { get; init; }  // çözücünün geri döndüğü hücre
        public Color OverlayBack { get; init; }          // duraklatma ekranı
        public Color OverlayText { get; init; }

        public static readonly SudokuTheme Light = new SudokuTheme
        {
            IsDark = false,
            Back = Color.WhiteSmoke,
            Text = Color.FromArgb(33, 33, 33),
            SubText = Color.FromArgb(100, 100, 100),
            Grid = Color.Black,
            CellBack = Color.White,
            RelatedBack = Color.FromArgb(232, 240, 254),
            SelectedBack = Color.FromArgb(187, 222, 251),
            SameNumberBack = Color.FromArgb(200, 230, 201),
            WrongBack = Color.FromArgb(255, 205, 210),
            GivenFore = Color.FromArgb(33, 33, 33),
            CorrectFore = Color.FromArgb(46, 125, 50),
            WrongFore = Color.FromArgb(211, 47, 47),
            HintFore = Color.FromArgb(25, 118, 210),
            RevealedFore = Color.Gray,
            SolverFore = Color.FromArgb(123, 31, 162),
            NoteFore = Color.FromArgb(110, 110, 110),
            NoteHighlight = Color.FromArgb(25, 118, 210),
            NotesModeBack = Color.FromArgb(255, 243, 205),
            CountFore = Color.FromArgb(25, 118, 210),
            Control = Color.White,
            ControlHover = Color.FromArgb(229, 241, 251),
            ControlBorder = Color.FromArgb(180, 180, 180),
            FlashBack = Color.FromArgb(255, 213, 79),
            SolverTryBack = Color.FromArgb(255, 249, 196),
            SolverTryFore = Color.FromArgb(230, 81, 0),
            SolverBacktrackBack = Color.FromArgb(255, 205, 210),
            OverlayBack = Color.FromArgb(236, 239, 241),
            OverlayText = Color.FromArgb(55, 71, 79),
        };

        public static readonly SudokuTheme Dark = new SudokuTheme
        {
            IsDark = true,
            Back = Color.FromArgb(30, 30, 34),
            Text = Color.FromArgb(230, 230, 230),
            SubText = Color.FromArgb(165, 165, 165),
            Grid = Color.FromArgb(140, 145, 155),
            CellBack = Color.FromArgb(40, 42, 48),
            RelatedBack = Color.FromArgb(50, 56, 70),
            SelectedBack = Color.FromArgb(38, 86, 135),
            SameNumberBack = Color.FromArgb(44, 88, 58),
            WrongBack = Color.FromArgb(110, 40, 45),
            GivenFore = Color.FromArgb(235, 235, 235),
            CorrectFore = Color.FromArgb(102, 187, 106),
            WrongFore = Color.FromArgb(239, 83, 80),
            HintFore = Color.FromArgb(100, 181, 246),
            RevealedFore = Color.FromArgb(140, 140, 140),
            SolverFore = Color.FromArgb(206, 147, 216),
            NoteFore = Color.FromArgb(150, 150, 155),
            NoteHighlight = Color.FromArgb(100, 181, 246),
            NotesModeBack = Color.FromArgb(95, 78, 25),
            CountFore = Color.FromArgb(100, 181, 246),
            Control = Color.FromArgb(48, 48, 54),
            ControlHover = Color.FromArgb(64, 64, 72),
            ControlBorder = Color.FromArgb(88, 88, 98),
            FlashBack = Color.FromArgb(150, 120, 30),
            SolverTryBack = Color.FromArgb(95, 80, 20),
            SolverTryFore = Color.FromArgb(255, 202, 40),
            SolverBacktrackBack = Color.FromArgb(110, 40, 45),
            OverlayBack = Color.FromArgb(36, 38, 44),
            OverlayText = Color.FromArgb(200, 200, 205),
        };
    }

    /// <summary>Temayı kontrollere uygulayan yardımcı metotlar.</summary>
    public static class ThemeHelper
    {
        /// <summary>Kontrolü ve içindeki tüm alt kontrolleri temaya göre boyar.</summary>
        public static void Apply(Control root, SudokuTheme t)
        {
            switch (root)
            {
                case Button b:
                    if (t.IsDark)
                    {
                        b.FlatStyle = FlatStyle.Flat;
                        b.UseVisualStyleBackColor = false;
                        b.BackColor = t.Control;
                        b.ForeColor = t.Text;
                        b.FlatAppearance.BorderColor = t.ControlBorder;
                        b.FlatAppearance.MouseOverBackColor = t.ControlHover;
                    }
                    else
                    {
                        b.FlatStyle = FlatStyle.Standard;
                        b.UseVisualStyleBackColor = true;
                        b.ForeColor = SystemColors.ControlText;
                    }
                    break;
                case ComboBox cb:
                    // Kendimiz çizdiğimiz listede Flat stil çizimimizi eziyor, standart stil kalmalı
                    cb.FlatStyle = (t.IsDark && cb.DrawMode == DrawMode.Normal) ? FlatStyle.Flat : FlatStyle.Standard;
                    cb.BackColor = t.IsDark ? t.Control : SystemColors.Window;
                    cb.ForeColor = t.IsDark ? t.Text : SystemColors.WindowText;
                    break;
                case TextBox tb:
                    tb.BackColor = t.IsDark ? t.Control : SystemColors.Window;
                    tb.ForeColor = t.IsDark ? t.Text : SystemColors.WindowText;
                    break;
                case ListView lv:
                    lv.BackColor = t.IsDark ? t.Control : SystemColors.Window;
                    lv.ForeColor = t.IsDark ? t.Text : SystemColors.WindowText;
                    break;
                default:
                    root.BackColor = t.Back;
                    root.ForeColor = t.Text;
                    break;
            }

            foreach (Control child in root.Controls)
                Apply(child, t);
        }

        /// <summary>
        /// Açılır listeyi kendimiz çiziyoruz; Windows açılır listenin seçili kutusunu
        /// koyu renge boyamadığı için koyu temada beyaz kalıyordu.
        /// </summary>
        public static void MakeThemeable(ComboBox cb)
        {
            cb.DrawMode = DrawMode.OwnerDrawFixed;
            cb.DrawItem += (s, e) =>
            {
                bool highlighted = (e.State & DrawItemState.Selected) != 0 && (e.State & DrawItemState.ComboBoxEdit) == 0;
                Color back = highlighted ? SystemColors.Highlight : cb.BackColor;
                Color fore = highlighted ? SystemColors.HighlightText : cb.ForeColor;
                using (var b = new SolidBrush(back)) e.Graphics.FillRectangle(b, e.Bounds);
                if (e.Index >= 0)
                    TextRenderer.DrawText(e.Graphics, cb.Items[e.Index]?.ToString(), cb.Font, e.Bounds, fore,
                                          TextFormatFlags.VerticalCenter | TextFormatFlags.Left);
            };
        }

        // Windows 10/11'de pencerenin başlık çubuğunu da koyu yapar
        [DllImport("dwmapi.dll")]
        private static extern int DwmSetWindowAttribute(IntPtr hwnd, int attribute, ref int value, int size);
        private const int DWMWA_USE_IMMERSIVE_DARK_MODE = 20;

        public static void SetDarkTitleBar(Form form, bool dark)
        {
            if (!form.IsHandleCreated) return;
            int value = dark ? 1 : 0;
            try { DwmSetWindowAttribute(form.Handle, DWMWA_USE_IMMERSIVE_DARK_MODE, ref value, sizeof(int)); }
            catch { /* eski Windows sürümlerinde desteklenmez */ }
        }
    }
}
