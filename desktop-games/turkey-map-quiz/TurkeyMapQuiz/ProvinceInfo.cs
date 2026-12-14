namespace Sehir_Oyunu;

/// <summary>81 ilin plaka kodu ve coğrafi bölgesi.</summary>
public static class ProvinceInfo
{
    public static readonly string[] Regions =
    {
        "Marmara", "Ege", "Akdeniz", "İç Anadolu", "Karadeniz", "Doğu Anadolu", "Güneydoğu Anadolu",
    };

    private const string Mar = "Marmara", Ege = "Ege", Akd = "Akdeniz", Ica = "İç Anadolu",
                         Kar = "Karadeniz", Dog = "Doğu Anadolu", Gda = "Güneydoğu Anadolu";

    private static readonly Dictionary<string, (int Plate, string Region)> Data = new()
    {
        ["Adana"] = (1, Akd),           ["Adıyaman"] = (2, Gda),       ["Afyonkarahisar"] = (3, Ege),
        ["Ağrı"] = (4, Dog),            ["Amasya"] = (5, Kar),         ["Ankara"] = (6, Ica),
        ["Antalya"] = (7, Akd),         ["Artvin"] = (8, Kar),         ["Aydın"] = (9, Ege),
        ["Balıkesir"] = (10, Mar),      ["Bilecik"] = (11, Mar),       ["Bingöl"] = (12, Dog),
        ["Bitlis"] = (13, Dog),         ["Bolu"] = (14, Kar),          ["Burdur"] = (15, Akd),
        ["Bursa"] = (16, Mar),          ["Çanakkale"] = (17, Mar),     ["Çankırı"] = (18, Ica),
        ["Çorum"] = (19, Kar),          ["Denizli"] = (20, Ege),       ["Diyarbakır"] = (21, Gda),
        ["Edirne"] = (22, Mar),         ["Elazığ"] = (23, Dog),        ["Erzincan"] = (24, Dog),
        ["Erzurum"] = (25, Dog),        ["Eskişehir"] = (26, Ica),     ["Gaziantep"] = (27, Gda),
        ["Giresun"] = (28, Kar),        ["Gümüşhane"] = (29, Kar),     ["Hakkari"] = (30, Dog),
        ["Hatay"] = (31, Akd),          ["Isparta"] = (32, Akd),       ["Mersin"] = (33, Akd),
        ["İstanbul"] = (34, Mar),       ["İzmir"] = (35, Ege),         ["Kars"] = (36, Dog),
        ["Kastamonu"] = (37, Kar),      ["Kayseri"] = (38, Ica),       ["Kırklareli"] = (39, Mar),
        ["Kırşehir"] = (40, Ica),       ["Kocaeli"] = (41, Mar),       ["Konya"] = (42, Ica),
        ["Kütahya"] = (43, Ege),        ["Malatya"] = (44, Dog),       ["Manisa"] = (45, Ege),
        ["Kahramanmaraş"] = (46, Akd),  ["Mardin"] = (47, Gda),        ["Muğla"] = (48, Ege),
        ["Muş"] = (49, Dog),            ["Nevşehir"] = (50, Ica),      ["Niğde"] = (51, Ica),
        ["Ordu"] = (52, Kar),           ["Rize"] = (53, Kar),          ["Sakarya"] = (54, Mar),
        ["Samsun"] = (55, Kar),         ["Siirt"] = (56, Gda),         ["Sinop"] = (57, Kar),
        ["Sivas"] = (58, Ica),          ["Tekirdağ"] = (59, Mar),      ["Tokat"] = (60, Kar),
        ["Trabzon"] = (61, Kar),        ["Tunceli"] = (62, Dog),       ["Şanlıurfa"] = (63, Gda),
        ["Uşak"] = (64, Ege),           ["Van"] = (65, Dog),           ["Yozgat"] = (66, Ica),
        ["Zonguldak"] = (67, Kar),      ["Aksaray"] = (68, Ica),       ["Bayburt"] = (69, Kar),
        ["Karaman"] = (70, Ica),        ["Kırıkkale"] = (71, Ica),     ["Batman"] = (72, Gda),
        ["Şırnak"] = (73, Gda),         ["Bartın"] = (74, Kar),        ["Ardahan"] = (75, Dog),
        ["Iğdır"] = (76, Dog),          ["Yalova"] = (77, Mar),        ["Karabük"] = (78, Kar),
        ["Kilis"] = (79, Gda),          ["Osmaniye"] = (80, Akd),      ["Düzce"] = (81, Kar),
    };

    /// <summary>İlin adına göre plaka ve bölge bilgisini doldurur.</summary>
    public static void Apply(Province p)
    {
        if (Data.TryGetValue(p.Name, out var info))
        {
            p.Plate = info.Plate;
            p.Region = info.Region;
        }
    }
}
