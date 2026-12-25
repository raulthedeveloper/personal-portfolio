using System.Text.Json;
using Portfolio.Api.Models;

namespace Portfolio.Api.Services;

public sealed class ExperienceStore(IWebHostEnvironment environment, TechnologyCatalog catalog)
{
    private readonly string path = Path.Combine(environment.ContentRootPath, "Content", "experience.json");
    private readonly SemaphoreSlim gate = new(1, 1);
    private readonly JsonSerializerOptions options = new(JsonSerializerDefaults.Web) { WriteIndented = true };

    public async Task<IReadOnlyList<ExperienceEntry>> ReadAsync(bool includeDrafts, CancellationToken token)
    {
        await gate.WaitAsync(token);
        try
        {
            var entries = await LoadAsync(token);
            return entries.Where(entry => includeDrafts || entry.Details.Status == "published")
                .Select(entry => entry with { Details = catalog.Normalize(entry.Details) })
                .OrderByDescending(entry => entry.Details.Current)
                .ThenByDescending(entry => entry.Details.StartDate, StringComparer.Ordinal)
                .ThenByDescending(entry => entry.Id).ToArray();
        }
        finally { gate.Release(); }
    }

    public async Task<ExperienceEntry?> SaveAsync(int? id, ExperienceInput details, CancellationToken token)
    {
        await gate.WaitAsync(token);
        try
        {
            var entries = await LoadAsync(token);
            var index = id.HasValue ? entries.FindIndex(entry => entry.Id == id) : -1;
            if (id.HasValue && index < 0) return null;

            var entry = new ExperienceEntry(id ?? (entries.Count == 0 ? 1 : entries.Max(entry => entry.Id) + 1),
                catalog.Normalize(details), DateTimeOffset.UtcNow);
            if (index >= 0) entries[index] = entry;
            else entries.Add(entry);
            await PersistAsync(entries, token);
            return entry;
        }
        finally { gate.Release(); }
    }

    public async Task<bool> DeleteAsync(int id, CancellationToken token)
    {
        await gate.WaitAsync(token);
        try
        {
            var entries = await LoadAsync(token);
            if (entries.RemoveAll(entry => entry.Id == id) == 0) return false;
            await PersistAsync(entries, token);
            return true;
        }
        finally { gate.Release(); }
    }

    private async Task<List<ExperienceEntry>> LoadAsync(CancellationToken token)
    {
        if (!File.Exists(path)) return [];
        await using var stream = File.OpenRead(path);
        return await JsonSerializer.DeserializeAsync<List<ExperienceEntry>>(stream, options, token)
            ?? throw new InvalidDataException("Experience content must contain a JSON array.");
    }

    private async Task PersistAsync(List<ExperienceEntry> entries, CancellationToken token)
    {
        Directory.CreateDirectory(Path.GetDirectoryName(path)!);
        var temporary = path + ".tmp";
        try
        {
            await File.WriteAllTextAsync(temporary, JsonSerializer.Serialize(entries, options), token);
            File.Move(temporary, path, overwrite: true);
        }
        finally
        {
            if (File.Exists(temporary)) File.Delete(temporary);
        }
    }
}
