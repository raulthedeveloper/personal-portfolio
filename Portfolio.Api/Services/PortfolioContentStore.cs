using System.Text.Json;
using Portfolio.Api.Models;

namespace Portfolio.Api.Services;

public sealed class PortfolioContentStore
{
    public PortfolioContent Content { get; }

    public PortfolioContentStore(IWebHostEnvironment environment)
    {
        var path = Path.Combine(environment.ContentRootPath, "Content", "portfolio.json");
        using var stream = File.OpenRead(path);
        Content = JsonSerializer.Deserialize<PortfolioContent>(
            stream, new JsonSerializerOptions(JsonSerializerDefaults.Web))
            ?? throw new InvalidDataException("Portfolio content must contain a JSON object.");
    }
}
