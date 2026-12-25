using Portfolio.Api.Models;

namespace Portfolio.Api.Services;

public sealed class ResumeService(
    ResumeContentStore content, ExperienceStore experience, TechnologyCatalog catalog)
{
    public async Task<ResumeDto> ReadAsync(CancellationToken token)
    {
        var profile = await content.ReadProfileAsync(token);
        var education = await content.ReadEducationAsync(token);
        var entries = await experience.ReadAsync(includeDrafts: false, token);
        var history = entries.Select(entry =>
        {
            var details = entry.Details;
            return new ResumeExperienceDto(entry.Id, details.Company, details.Title, details.Location,
                details.StartDate, details.EndDate, details.Current, details.DatesConfirmed,
                details.Description, details.Responsibilities, details.Achievements, details.TechnologyIds);
        }).ToArray();
        return new ResumeDto(profile, history, catalog.Content.Categories, catalog.Content.Technologies,
            education.Education, education.ProfessionalDevelopment);
    }
}
