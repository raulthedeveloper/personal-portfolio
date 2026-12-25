using Microsoft.AspNetCore.Mvc;
using Portfolio.Api.Models;
using Portfolio.Api.Services;

namespace Portfolio.Api.Controllers;

[ApiController]
[Route("wp-json/wp/v2/tech_skills")]
public sealed class TechSkillsController(PortfolioContentStore store) : ControllerBase
{
    [HttpGet]
    public ActionResult<IReadOnlyList<WordPressPost<SkillFields>>> GetAll() => Ok(store.Content.Skills);

    [HttpGet("{id:int}")]
    public ActionResult<WordPressPost<SkillFields>> GetById(int id)
    {
        var item = store.Content.Skills.FirstOrDefault(item => item.Id == id);
        return item is null ? NotFound() : Ok(item);
    }
}
