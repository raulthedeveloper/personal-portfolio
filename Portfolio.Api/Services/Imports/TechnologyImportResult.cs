namespace Portfolio.Api.Services.Imports;

public sealed record TechnologyImportConflict(string RecordType, string Id, IReadOnlyList<string> Fields);

public sealed record TechnologyImportResult(
    int InsertedCategories,
    int InsertedTechnologies,
    int SkippedCategories,
    int SkippedTechnologies,
    IReadOnlyList<TechnologyImportConflict> Conflicts)
{
    public int Inserted => InsertedCategories + InsertedTechnologies;
    public int Skipped => SkippedCategories + SkippedTechnologies;
    public int Conflicting => Conflicts.Count;
}

public sealed class TechnologyImportValidationException(IReadOnlyList<string> errors)
    : Exception("The technology catalog failed validation.")
{
    public IReadOnlyList<string> Errors { get; } = errors;
}
