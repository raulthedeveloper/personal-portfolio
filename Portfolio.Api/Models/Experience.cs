using System.ComponentModel.DataAnnotations;

namespace Portfolio.Api.Models;

public sealed record ExperienceInput : IValidatableObject
{
    [Required, StringLength(120)]
    public string Title { get; init; } = "";

    [Required, StringLength(160)]
    public string Company { get; init; } = "";

    [StringLength(160)]
    public string Location { get; init; } = "";

    [Required, RegularExpression(@"^\d{4}-(0[1-9]|1[0-2])$")]
    public string StartDate { get; init; } = "";

    [RegularExpression(@"^\d{4}-(0[1-9]|1[0-2])$")]
    public string? EndDate { get; init; }

    public bool Current { get; init; }
    public bool DatesConfirmed { get; init; }

    [Required, StringLength(8000)]
    public string Description { get; init; } = "";

    [MaxLength(30)]
    public string[] TechnologyIds { get; init; } = [];

    [MaxLength(30)]
    public string[] Technologies { get; init; } = [];

    [MaxLength(30)]
    public string[] Responsibilities { get; init; } = [];

    [MaxLength(30)]
    public string[] Achievements { get; init; } = [];

    [Required, RegularExpression("^(draft|published)$")]
    public string Status { get; init; } = "draft";

    public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
    {
        if (!Current && string.IsNullOrWhiteSpace(EndDate))
            yield return new ValidationResult("An end date is required for a previous role.", [nameof(EndDate)]);

        if (!Current && string.CompareOrdinal(EndDate, StartDate) < 0)
            yield return new ValidationResult("End date must be on or after start date.", [nameof(EndDate)]);

        if (new[] { TechnologyIds, Technologies, Responsibilities, Achievements }
            .Any(items => items is null || items.Any(value => string.IsNullOrWhiteSpace(value) || value.Length > 1000)))
            yield return new ValidationResult("List entries must contain between 1 and 1000 characters.");
    }
}

public sealed record ExperienceEntry(int Id, ExperienceInput Details, DateTimeOffset UpdatedAt);
