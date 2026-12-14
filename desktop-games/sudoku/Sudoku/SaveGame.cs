using System;
using System.IO;
using System.Text.Json;

namespace SudokuOyunu2
{
    /// <summary>Programın ayar ve kayıt dosyalarını tuttuğu klasör: %AppData%\SudokuOyunu2</summary>
    public static class AppFiles
    {
        public static string Folder => Path.Combine(
            Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData), "SudokuOyunu2");

        public static string PathOf(string fileName) => Path.Combine(Folder, fileName);

        public static string FormatTime(int totalSeconds) =>
            (totalSeconds / 60).ToString("00") + ":" + (totalSeconds % 60).ToString("00");
    }

    /// <summary>
    /// Yarım kalan oyunun kaydı. JSON iki boyutlu dizileri desteklemediği için
    /// 9x9 tahta 81 elemanlı tek boyutlu dizilere çevrilerek saklanır.
    /// </summary>
    public sealed class SaveData
    {
        public int Difficulty { get; set; }
        public int[] Board { get; set; } = Array.Empty<int>();
        public int[] Solution { get; set; } = Array.Empty<int>();
        public int[] Kinds { get; set; } = Array.Empty<int>();       // CellKind değerleri
        public int[] NoteMasks { get; set; } = Array.Empty<int>();   // her hücrenin notları: bit n = n notu var
        public int Seconds { get; set; }
        public int Mistakes { get; set; }
        public int Score { get; set; }
        public int HintsLeft { get; set; }
        public DateTime SavedAt { get; set; }
    }

    public static class SaveStore
    {
        private static string FilePath => AppFiles.PathOf("kayit.json");

        public static void Save(SaveData data)
        {
            try
            {
                Directory.CreateDirectory(AppFiles.Folder);
                File.WriteAllText(FilePath, JsonSerializer.Serialize(data));
            }
            catch { /* kaydedilemezse oyun yine de kapanır */ }
        }

        /// <summary>Kayıt yoksa ya da bozuksa null döner.</summary>
        public static SaveData? Load()
        {
            try
            {
                if (!File.Exists(FilePath)) return null;
                var data = JsonSerializer.Deserialize<SaveData>(File.ReadAllText(FilePath));
                if (data == null || data.Board.Length != 81 || data.Solution.Length != 81 ||
                    data.Kinds.Length != 81 || data.NoteMasks.Length != 81 ||
                    data.Difficulty < 0 || data.Difficulty > 2)
                    return null;
                return data;
            }
            catch { return null; }
        }

        public static void Delete()
        {
            try { if (File.Exists(FilePath)) File.Delete(FilePath); }
            catch { }
        }
    }

    /// <summary>Küçük kullanıcı tercihleri: tema ve son girilen isim.</summary>
    public static class Prefs
    {
        public static bool LoadDark() => Read("tema.txt") == "dark";
        public static void SaveDark(bool dark) => Write("tema.txt", dark ? "dark" : "light");

        public static string LoadName() => Read("isim.txt");
        public static void SaveName(string name) => Write("isim.txt", name);

        private static string Read(string file)
        {
            try { return File.Exists(AppFiles.PathOf(file)) ? File.ReadAllText(AppFiles.PathOf(file)).Trim() : ""; }
            catch { return ""; }
        }

        private static void Write(string file, string text)
        {
            try
            {
                Directory.CreateDirectory(AppFiles.Folder);
                File.WriteAllText(AppFiles.PathOf(file), text);
            }
            catch { }
        }
    }
}
