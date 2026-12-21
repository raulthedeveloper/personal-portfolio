namespace Portfolio.APi.Models;

// Explicit public DTOs deliberately omit personal contact information.
public sealed record ResumeProfileDto(
    int Id, string Name, string Title, string Location, IReadOnlyList<string> Summary);

public sealed record TechnologyCategoryDto(string Id, string Name);

public sealed record TechnologyDto(string Id, string Name, string CategoryId);

public sealed record TechnologyCatalogDto(
    IReadOnlyList<TechnologyCategoryDto> Categories,
    IReadOnlyList<TechnologyDto> Technologies);

public sealed record EducationDto(
    int Id, string Institution, string Location, string FieldOfStudy, string Status, string Note);

public sealed record ProfessionalDevelopmentDto(int Id, string Description);

public sealed record EducationContent(
    IReadOnlyList<EducationDto> Education,
    IReadOnlyList<ProfessionalDevelopmentDto> ProfessionalDevelopment);

public sealed record ResumeExperienceDto(
    int Id, string Company, string Title, string Location,
    string StartDate, string? EndDate, bool Current, bool DatesConfirmed,
    string Description, IReadOnlyList<string> Responsibilities,
    IReadOnlyList<string> Achievements, IReadOnlyList<string> TechnologyIds);

public sealed record ResumeDto(
    ResumeProfileDto Profile,
    IReadOnlyList<ResumeExperienceDto> Experience,
    IReadOnlyList<TechnologyCategoryDto> TechnologyCategories,
    IReadOnlyList<TechnologyDto> Technologies,
    IReadOnlyList<EducationDto> Education,
    IReadOnlyList<ProfessionalDevelopmentDto> ProfessionalDevelopment);
