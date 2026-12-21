using Microsoft.AspNetCore.Mvc;
using Portfolio.APi.Models;
using Portfolio.APi.Services;

namespace Portfolio.APi.Controllers;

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
public sealed class TechnologiesController(TechnologyCatalog catalog) : ControllerBase
{
    [HttpGet]
    public ActionResult<TechnologyCatalogDto> Get() => Ok(catalog.Content);
}
