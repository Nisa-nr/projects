using System.Text.Json;

namespace Sehir_Oyunu;


public static class GeoDataLoader
{
    public const string LocalFileName = "turkiye-iller.geojson";

    private static readonly string[] SourceUrls =
    {
        "https://raw.githubusercontent.com/cihadturhan/tr-geojson/master/geo/tr-cities-utf8.json",
        "https://raw.githubusercontent.com/alpers/Turkey-Maps-GeoJSON/master/tr-cities.json",
        
        "https://cdn.jsdelivr.net/gh/cihadturhan/tr-geojson@master/geo/tr-cities-utf8.json",
    };

    private static readonly string[] NameKeys =
        { "name", "NAME_1", "il_adi", "ilAdi", "il", "NAME", "Name", "ad" };

    public static async Task<List<Province>> LoadAsync()
    {
        string path = Path.Combine(AppContext.BaseDirectory, LocalFileName);

        if (File.Exists(path))
            return Parse(await File.ReadAllTextAsync(path));

        using var http = new HttpClient { Timeout = TimeSpan.FromSeconds(30) };
        var errors = new List<string>();
        foreach (var url in SourceUrls)
        {
            try
            {
                string json = await http.GetStringAsync(url);
                var provinces = Parse(json);
                if (provinces.Count >= 81)
                {
                    await File.WriteAllTextAsync(path, json);
                    return provinces;
                }
                errors.Add($"{url}: yalnızca {provinces.Count} il bulundu");
            }
            catch (Exception ex)
            {
                errors.Add($"{url}: {ex.Message}");
            }
        }

        throw new InvalidOperationException(
            "Harita verisi indirilemedi. İl sınırlarını içeren bir GeoJSON dosyasını " +
            $"'{LocalFileName}' adıyla programın klasörüne koyabilirsiniz.\n\n" +
            string.Join("\n", errors));
    }

    public static List<Province> Parse(string json)
    {
        using var doc = JsonDocument.Parse(json);
        var result = new List<Province>();

        foreach (var feature in doc.RootElement.GetProperty("features").EnumerateArray())
        {
            if (!feature.TryGetProperty("geometry", out var geom) || geom.ValueKind != JsonValueKind.Object)
                continue;

            string? name = ReadName(feature);
            if (string.IsNullOrWhiteSpace(name)) continue;

            var polygons = new List<GeoPolygon>();
            string? type = geom.GetProperty("type").GetString();
            var coords = geom.GetProperty("coordinates");

            if (type == "Polygon")
                polygons.Add(ReadPolygon(coords));
            else if (type == "MultiPolygon")
                foreach (var p in coords.EnumerateArray())
                    polygons.Add(ReadPolygon(p));
            else
                continue;

            polygons.RemoveAll(p => p.Rings.Count == 0 || p.Rings[0].Length < 3);
            if (polygons.Count > 0)
            {
                var province = new Province(name, polygons);
                ProvinceInfo.Apply(province); // plaka + bölge
                result.Add(province);
            }
        }
        return result;
    }

    private static string? ReadName(JsonElement feature)
    {
        if (!feature.TryGetProperty("properties", out var props) || props.ValueKind != JsonValueKind.Object)
            return null;
        foreach (var key in NameKeys)
        {
            if (props.TryGetProperty(key, out var v) && v.ValueKind == JsonValueKind.String)
            {
                string name = v.GetString()!.Trim();
                return name == "Afyon" ? "Afyonkarahisar" : name; // resmî il adı
            }
        }
        return null;
    }

    private static GeoPolygon ReadPolygon(JsonElement polyCoords)
    {
        var poly = new GeoPolygon();
        foreach (var ring in polyCoords.EnumerateArray())
        {
            var pts = new List<GeoPoint>();
            foreach (var pt in ring.EnumerateArray())
                pts.Add(new GeoPoint(pt[0].GetDouble(), pt[1].GetDouble()));
            poly.Rings.Add(pts.ToArray());
        }
        return poly;
    }
}