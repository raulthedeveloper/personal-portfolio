using Microsoft.AspNetCore.Mvc;
using Portfolio.Api.Models;
using Portfolio.Api.Services;
using Portfolio.Api.Data;
using Microsoft.EntityFrameworkCore;


namespace Portfolio.Api.Controllers;

[ApiController]
[Route("api/resume")]
public sealed class ResumeController(ResumeService resume) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<ResumeDto>> Get(CancellationToken token)
        => Ok(await resume.ReadAsync(token));
}

[ApiController]
[Route("api/technologies")]
public sealed class TechnologiesController(TechnologyCatalog catalog, AppDbContext db) : ControllerBase
{
    [HttpGet]
public async Task<ActionResult<TechnologyCatalogDto>> Get()
{
    var categories = await db.TechnologyCategories
        .AsNoTracking()
        .Select(c => new TechnologyCategoryDto(c.Id, c.Name))
        .ToListAsync();

    var technologies = await db.Technologies
        .AsNoTracking()
        .Select(t => new TechnologyDto(t.Id, t.Name, t.CategoryId))
        .ToListAsync();

    return Ok(new TechnologyCatalogDto(categories, technologies));
}
}
