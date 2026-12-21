using System.Text.Json;
using Portfolio.APi.Models;

namespace Portfolio.APi.Services;

public sealed class TechnologyCatalog
{
    public TechnologyCatalogDto Content { get; }
    private readonly Dictionary<string, TechnologyDto> byId;
    private readonly Dictionary<string, TechnologyDto> byName;

    public TechnologyCatalog(IWebHostEnvironment environment)
    {
        var path = Path.Combine(environment.ContentRootPath, "Content", "technologies.json");
        using var stream = File.OpenRead(path);
        Content = JsonSerializer.Deserialize<TechnologyCatalogDto>(stream,
            new JsonSerializerOptions(JsonSerializerDefaults.Web))
            ?? throw new InvalidDataException("The technology catalog must contain a JSON object.");
        byId = Content.Technologies.ToDictionary(technology => technology.Id, StringComparer.Ordinal);
        byName = Content.Technologies.ToDictionary(technology => technology.Name, StringComparer.OrdinalIgnoreCase);
        var categories = Content.Categories.Select(category => category.Id).ToHashSet(StringComparer.Ordinal);
        if (categories.Count != Content.Categories.Count || Content.Technologies.Any(technology => !categories.Contains(technology.CategoryId)))
            throw new InvalidDataException("Technology categories must be unique and all references must exist.");
    }

    public bool ContainsId(string id) => byId.ContainsKey(id);

    public ExperienceInput Normalize(ExperienceInput input)
    {
        // IDs are authoritative. Older clients can still send display names.
        var technologies = input.TechnologyIds.Length > 0
            ? input.TechnologyIds.Distinct(StringComparer.Ordinal).Select(id => byId[id]).ToArray()
            : input.Technologies.Where(byName.ContainsKey).Select(name => byName[name]).DistinctBy(technology => technology.Id).ToArray();
        return input with
        {
            TechnologyIds = technologies.Select(technology => technology.Id).ToArray(),
            Technologies = input.TechnologyIds.Length > 0
                ? technologies.Select(technology => technology.Name).ToArray()
                : input.Technologies
        };
    }
}
