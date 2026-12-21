using Microsoft.AspNetCore.Mvc;
using Portfolio.APi.Models;
using Portfolio.APi.Services;

namespace Portfolio.APi.Controllers;

[ApiController]
[Route("api/experience")]
public sealed class ExperienceController(ExperienceStore store) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IReadOnlyList<ExperienceEntry>>> Get(CancellationToken token)
        => Ok(await store.ReadAsync(includeDrafts: false, token));
}

[ApiController]
[Route("api/admin/experience")]
public sealed class ExperienceAdminController(ExperienceStore store, IWebHostEnvironment environment, TechnologyCatalog catalog) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IReadOnlyList<ExperienceEntry>>> Get(CancellationToken token)
        => environment.IsDevelopment() ? Ok(await store.ReadAsync(includeDrafts: true, token)) : NotFound();

    [HttpPost]
    public async Task<ActionResult<ExperienceEntry>> Create(ExperienceInput input, CancellationToken token)
    {
        if (!environment.IsDevelopment()) return NotFound();
        var validation = ValidateReferences(input);
        if (validation is not null) return validation;
        var entry = await store.SaveAsync(null, input, token);
        return StatusCode(StatusCodes.Status201Created, entry);
    }

    [HttpPut("{id:int}")]
    public async Task<ActionResult<ExperienceEntry>> Update(int id, ExperienceInput input, CancellationToken token)
    {
        if (!environment.IsDevelopment()) return NotFound();
        var validation = ValidateReferences(input);
        if (validation is not null) return validation;
        var entry = await store.SaveAsync(id, input, token);
        return entry is null ? NotFound() : Ok(entry);
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id, CancellationToken token)
    {
        if (!environment.IsDevelopment()) return NotFound();
        return await store.DeleteAsync(id, token) ? NoContent() : NotFound();
    }

    private ActionResult? ValidateReferences(ExperienceInput input)
    {
        if (input.TechnologyIds.Any(id => !catalog.ContainsId(id)))
        {
            ModelState.AddModelError(nameof(input.TechnologyIds), "All technology IDs must exist in the technology catalog.");
            return ValidationProblem(ModelState);
        }
        return null;
    }

}
