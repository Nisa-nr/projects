namespace Sehir_Oyunu;

/// <summary>Coğrafi nokta (boylam / enlem).</summary>
public readonly record struct GeoPoint(double Lon, double Lat);

/// <summary>
/// Tek bir poligon: ilk halka dış sınır, sonrakiler delikler (iç halkalar).
/// </summary>
public sealed class GeoPolygon
{
    public List<GeoPoint[]> Rings { get; } = new();
}

public enum ProvinceState { Unanswered, Correct, Wrong }

/// <summary>Bir il ve onun gerçek sınır poligonları.</summary>
public sealed class Province
{
    public string Name { get; }
    public List<GeoPolygon> Polygons { get; }
    public ProvinceState State { get; set; } = ProvinceState.Unanswered;

    /// <summary>Plaka kodu (1-81) ve coğrafi bölge; <see cref="ProvinceInfo"/> tarafından doldurulur.</summary>
    public int Plate { get; set; }
    public string Region { get; set; } = "";

    // Hızlı ön eleme için sınır kutusu
    public double MinLon { get; }
    public double MaxLon { get; }
    public double MinLat { get; }
    public double MaxLat { get; }

    /// <summary>İsim etiketinin yazılacağı nokta (en büyük parçanın ağırlık merkezi).</summary>
    public GeoPoint LabelPoint { get; }

    public Province(string name, List<GeoPolygon> polygons)
    {
        Name = name;
        Polygons = polygons;

        MinLon = MinLat = double.MaxValue;
        MaxLon = MaxLat = double.MinValue;
        foreach (var poly in polygons)
            foreach (var p in poly.Rings[0])
            {
                MinLon = Math.Min(MinLon, p.Lon); MaxLon = Math.Max(MaxLon, p.Lon);
                MinLat = Math.Min(MinLat, p.Lat); MaxLat = Math.Max(MaxLat, p.Lat);
            }

        LabelPoint = ComputeLabelPoint();
    }

    /// <summary>
    /// Nokta bu ilin sınırları içinde mi? Piksel rengine değil, gerçek sınır
    /// poligonuna göre ışın atma (ray casting) algoritmasıyla hesaplanır.
    /// Adalar (MultiPolygon) ve delikler (iç halkalar) desteklenir.
    /// </summary>
    public bool Contains(GeoPoint pt)
    {
        if (pt.Lon < MinLon || pt.Lon > MaxLon || pt.Lat < MinLat || pt.Lat > MaxLat)
            return false;

        foreach (var poly in Polygons)
        {
            if (!RingContains(poly.Rings[0], pt)) continue;

            bool inHole = false;
            for (int i = 1; i < poly.Rings.Count; i++)
            {
                if (RingContains(poly.Rings[i], pt)) { inHole = true; break; }
            }
            if (!inHole) return true;
        }
        return false;
    }

    private static bool RingContains(GeoPoint[] ring, GeoPoint pt)
    {
        bool inside = false;
        for (int i = 0, j = ring.Length - 1; i < ring.Length; j = i++)
        {
            var a = ring[i];
            var b = ring[j];
            if ((a.Lat > pt.Lat) != (b.Lat > pt.Lat))
            {
                double xCross = (b.Lon - a.Lon) * (pt.Lat - a.Lat) / (b.Lat - a.Lat) + a.Lon;
                if (pt.Lon < xCross) inside = !inside;
            }
        }
        return inside;
    }

    private GeoPoint ComputeLabelPoint()
    {
        GeoPoint[]? best = null;
        double bestArea = -1;
        foreach (var poly in Polygons)
        {
            double area = Math.Abs(SignedArea(poly.Rings[0]));
            if (area > bestArea) { bestArea = area; best = poly.Rings[0]; }
        }
        if (best == null || bestArea <= 0)
            return new GeoPoint((MinLon + MaxLon) / 2, (MinLat + MaxLat) / 2);

        double cx = 0, cy = 0, a = 0;
        for (int i = 0, j = best.Length - 1; i < best.Length; j = i++)
        {
            double cross = best[j].Lon * best[i].Lat - best[i].Lon * best[j].Lat;
            a += cross;
            cx += (best[j].Lon + best[i].Lon) * cross;
            cy += (best[j].Lat + best[i].Lat) * cross;
        }
        a *= 0.5;
        var c = new GeoPoint(cx / (6 * a), cy / (6 * a));
        // Ağırlık merkezi il dışına düşerse (hilal biçimli iller) kutu merkezini kullan
        return Contains(c) ? c : new GeoPoint((MinLon + MaxLon) / 2, (MinLat + MaxLat) / 2);
    }

    private static double SignedArea(GeoPoint[] ring)
    {
        double s = 0;
        for (int i = 0, j = ring.Length - 1; i < ring.Length; j = i++)
            s += ring[j].Lon * ring[i].Lat - ring[i].Lon * ring[j].Lat;
        return s / 2;
    }
}