using System.ComponentModel;

namespace Sehir_Oyunu;

/// <summary>Açık / koyu tema renk paleti.</summary>
public sealed record Theme(
    Color Back,         // pencere ve paneller
    Color Text,         // yazılar
    Color SubText,      // durum satırı
    Color Sea,          // harita arka planı (deniz)
    Color Land,         // cevaplanmamış il
    Color LandHover,    // üzerine gelinen il
    Color LandOutside,  // seçili bölge dışındaki iller
    Color Border,       // il sınırları
    Color Correct,      // doğru bilinen il
    Color Wrong,        // yanlış / kaçırılan il
    Color Accent,       // ters modda yanıp sönen il
    Color LabelText,    // çalışma modundaki il adları
    Color Control,      // buton / açılır liste arka planı
    Color ControlHover, // buton üzerine gelince
    Color ControlBorder,
    Color InfoBack,     // bilgi kutusu
    Color Danger,       // hak ve son saniyeler
    Color Track,        // süre çubuğunun boş kısmı
    Color TimeFill)     // süre çubuğunun dolu kısmı
{
    public static readonly Theme Light = new(
        Back: Color.FromArgb(250, 250, 250),
        Text: Color.FromArgb(33, 33, 33),
        SubText: Color.FromArgb(90, 90, 90),
        Sea: Color.FromArgb(214, 234, 248),
        Land: Color.FromArgb(245, 240, 225),
        LandHover: Color.FromArgb(255, 226, 150),
        LandOutside: Color.FromArgb(222, 222, 222),
        Border: Color.FromArgb(110, 110, 110),
        Correct: Color.FromArgb(76, 175, 80),
        Wrong: Color.FromArgb(229, 57, 53),
        Accent: Color.FromArgb(255, 152, 0),
        LabelText: Color.FromArgb(70, 70, 70),
        Control: Color.White,
        ControlHover: Color.FromArgb(229, 241, 251),
        ControlBorder: Color.FromArgb(180, 180, 180),
        InfoBack: Color.White,
        Danger: Color.Crimson,
        Track: Color.FromArgb(220, 220, 220),
        TimeFill: Color.FromArgb(33, 150, 243));

    public static readonly Theme Dark = new(
        Back: Color.FromArgb(30, 30, 34),
        Text: Color.FromArgb(235, 235, 235),
        SubText: Color.FromArgb(170, 170, 170),
        Sea: Color.FromArgb(17, 30, 46),
        Land: Color.FromArgb(62, 66, 75),
        LandHover: Color.FromArgb(130, 108, 45),
        LandOutside: Color.FromArgb(38, 40, 45),
        Border: Color.FromArgb(125, 130, 140),
        Correct: Color.FromArgb(56, 142, 60),
        Wrong: Color.FromArgb(198, 40, 40),
        Accent: Color.FromArgb(255, 167, 38),
        LabelText: Color.FromArgb(215, 215, 215),
        Control: Color.FromArgb(45, 45, 50),
        ControlHover: Color.FromArgb(62, 62, 70),
        ControlBorder: Color.FromArgb(85, 85, 95),
        InfoBack: Color.FromArgb(45, 45, 52),
        Danger: Color.FromArgb(255, 99, 99),
        Track: Color.FromArgb(60, 60, 66),
        TimeFill: Color.FromArgb(66, 165, 245));
}

/// <summary>
/// Temaya göre renklendirilebilen basit süre çubuğu.
/// (Standart ProgressBar'ın rengi Windows tarafından belirlendiği için koyu temada değiştirilemiyor.)
/// </summary>
public sealed class TimeBar : Control
{
    private double _value;

    public TimeBar()
    {
        SetStyle(ControlStyles.AllPaintingInWmPaint | ControlStyles.OptimizedDoubleBuffer |
                 ControlStyles.UserPaint | ControlStyles.ResizeRedraw, true);
    }

    /// <summary>0 ile 1 arası doluluk oranı.</summary>
    [DesignerSerializationVisibility(DesignerSerializationVisibility.Hidden)]
    public double Value
    {
        get => _value;
        set { _value = Math.Clamp(value, 0, 1); Invalidate(); }
    }

    [DesignerSerializationVisibility(DesignerSerializationVisibility.Hidden)]
    public Color TrackColor { get; set; } = Color.LightGray;
    [DesignerSerializationVisibility(DesignerSerializationVisibility.Hidden)]
    public Color FillColor { get; set; } = Color.DodgerBlue;
    [DesignerSerializationVisibility(DesignerSerializationVisibility.Hidden)]
    public Color WarnColor { get; set; } = Color.Crimson;

    protected override void OnPaint(PaintEventArgs e)
    {
        using var track = new SolidBrush(TrackColor);
        e.Graphics.FillRectangle(track, ClientRectangle);

        int w = (int)Math.Round(ClientSize.Width * _value);
        if (w <= 0) return;
        using var fill = new SolidBrush(_value <= 10.0 / 60 ? WarnColor : FillColor);
        e.Graphics.FillRectangle(fill, 0, 0, w, ClientSize.Height);
    }
}
