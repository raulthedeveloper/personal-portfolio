using System.Text.Json;
using Portfolio.Api.Models;

namespace Portfolio.Api.Services;

public sealed class ResumeContentStore(IWebHostEnvironment environment)
{
    private readonly JsonSerializerOptions options = new(JsonSerializerDefaults.Web);

    public Task<ResumeProfileDto> ReadProfileAsync(CancellationToken token)
        => ReadAsync<ResumeProfileDto>("profile.json", token);

    public Task<EducationContent> ReadEducationAsync(CancellationToken token)
        => ReadAsync<EducationContent>("education.json", token);

    private async Task<T> ReadAsync<T>(string file, CancellationToken token)
    {
        var path = Path.Combine(environment.ContentRootPath, "Content", file);
        await using var stream = File.OpenRead(path);
        return await JsonSerializer.DeserializeAsync<T>(stream, options, token)
            ?? throw new InvalidDataException($"{file} must contain a JSON object.");
    }
}
