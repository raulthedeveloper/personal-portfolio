using System.Data;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using Portfolio.Api.Data;
using Portfolio.Api.Entities;
using Portfolio.Api.Models;

namespace Portfolio.Api.Services.Imports;

public sealed class TechnologyImportService(AppDbContext database, IWebHostEnvironment environment)
{
    public async Task<TechnologyImportResult> ImportAsync(CancellationToken cancellationToken = default)
    {
        var path = Path.Combine(environment.ContentRootPath, "Content", "technologies.json");
        TechnologyCatalogDto? catalog;
        await using (var stream = File.OpenRead(path))
        {
            catalog = await JsonSerializer.DeserializeAsync<TechnologyCatalogDto>(
                stream, new JsonSerializerOptions(JsonSerializerDefaults.Web), cancellationToken);
        }

        Validate(catalog);
        var categories = catalog!.Categories;
        var technologies = catalog.Technologies;
        var categoryIds = categories.Select(category => category.Id).ToArray();
        var technologyIds = technologies.Select(technology => technology.Id).ToArray();

        // Compare and insert in the same snapshot. Concurrent changes may require a safe rerun.
        await using var transaction = await database.Database.BeginTransactionAsync(
            IsolationLevel.Serializable, cancellationToken);

        var existingCategories = (await database.TechnologyCategories.AsNoTracking()
                .Where(category => categoryIds.Contains(category.Id)).ToListAsync(cancellationToken))
            .ToDictionary(category => category.Id, StringComparer.Ordinal);
        var existingTechnologies = (await database.Technologies.AsNoTracking()
                .Where(technology => technologyIds.Contains(technology.Id)).ToListAsync(cancellationToken))
            .ToDictionary(technology => technology.Id, StringComparer.Ordinal);

        var newCategories = new List<TechnologyCategory>();
        var newTechnologies = new List<Technology>();
        var conflicts = new List<TechnologyImportConflict>();
        var skippedCategories = 0;
        var skippedTechnologies = 0;

        foreach (var category in categories)
        {
            if (!existingCategories.TryGetValue(category.Id, out var existing))
            {
                newCategories.Add(new TechnologyCategory { Id = category.Id, Name = category.Name });
            }
            else if (string.Equals(existing.Name, category.Name, StringComparison.Ordinal))
            {
                skippedCategories++;
            }
            else
            {
                conflicts.Add(new TechnologyImportConflict("category", category.Id, ["Name"]));
            }
        }

        foreach (var technology in technologies)
        {
            if (!existingTechnologies.TryGetValue(technology.Id, out var existing))
            {
                newTechnologies.Add(new Technology
                {
                    Id = technology.Id,
                    Name = technology.Name,
                    CategoryId = technology.CategoryId
                });
                continue;
            }

            var differentFields = new List<string>();
            if (!string.Equals(existing.Name, technology.Name, StringComparison.Ordinal))
                differentFields.Add("Name");
            if (!string.Equals(existing.CategoryId, technology.CategoryId, StringComparison.Ordinal))
                differentFields.Add("CategoryId");

            if (differentFields.Count == 0) skippedTechnologies++;
            else conflicts.Add(new TechnologyImportConflict("technology", technology.Id, differentFields));
        }

        // Abort the entire import before tracking changes if any existing row disagrees.
        if (conflicts.Count > 0)
        {
            await transaction.RollbackAsync(cancellationToken);
            return new TechnologyImportResult(0, 0, skippedCategories, skippedTechnologies, conflicts);
        }

        database.TechnologyCategories.AddRange(newCategories);
        database.Technologies.AddRange(newTechnologies);
        if (newCategories.Count > 0 || newTechnologies.Count > 0)
            await database.SaveChangesAsync(cancellationToken);
        await transaction.CommitAsync(cancellationToken);

        return new TechnologyImportResult(newCategories.Count, newTechnologies.Count,
            skippedCategories, skippedTechnologies, conflicts);
    }

    private static void Validate(TechnologyCatalogDto? catalog)
    {
        var errors = new List<string>();
        if (catalog?.Categories is null || catalog.Technologies is null)
            throw new TechnologyImportValidationException(["Both categories and technologies arrays are required."]);

        var categoryIds = new HashSet<string>(StringComparer.Ordinal);
        var technologyIds = new HashSet<string>(StringComparer.Ordinal);

        for (var index = 0; index < catalog.Categories.Count; index++)
        {
            var category = catalog.Categories[index];
            var prefix = $"categories[{index}]";
            if (category is null) { errors.Add($"{prefix} must contain a category object."); continue; }
            ValidateId(category.Id, prefix + ".id", errors);
            ValidateName(category.Name, prefix + ".name", errors);
            if (category.Id is not null && !categoryIds.Add(category.Id))
                errors.Add($"{prefix}.id duplicates an earlier category ID.");
        }

        for (var index = 0; index < catalog.Technologies.Count; index++)
        {
            var technology = catalog.Technologies[index];
            var prefix = $"technologies[{index}]";
            if (technology is null) { errors.Add($"{prefix} must contain a technology object."); continue; }
            ValidateId(technology.Id, prefix + ".id", errors);
            ValidateName(technology.Name, prefix + ".name", errors);
            ValidateId(technology.CategoryId, prefix + ".categoryId", errors);
            if (technology.Id is not null && !technologyIds.Add(technology.Id))
                errors.Add($"{prefix}.id duplicates an earlier technology ID.");
            if (technology.CategoryId is null || !categoryIds.Contains(technology.CategoryId))
                errors.Add($"{prefix}.categoryId must reference a category in this catalog.");
        }

        if (errors.Count > 0) throw new TechnologyImportValidationException(errors);
    }

    private static void ValidateId(string? value, string field, List<string> errors)
    {
        if (string.IsNullOrWhiteSpace(value) || value.Any(character => char.IsWhiteSpace(character) || char.IsControl(character)))
            errors.Add($"{field} must be a nonempty ID without whitespace or control characters.");
    }

    private static void ValidateName(string? value, string field, List<string> errors)
    {
        if (string.IsNullOrWhiteSpace(value) || value.Length > 100 || value != value.Trim() || value.Any(char.IsControl))
            errors.Add($"{field} must contain 1–100 characters without surrounding whitespace or control characters.");
    }
}
