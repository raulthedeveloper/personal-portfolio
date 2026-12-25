using Microsoft.AspNetCore.Mvc;
using Portfolio.Api.Models;
using Portfolio.Api.Services;

namespace Portfolio.Api.Controllers;

[ApiController]
[Route("wp-json/wp/v2/personal_portfolio")]
public sealed class PersonalPortfolioController(PortfolioContentStore store) : ControllerBase
{
    [HttpGet]
    public ActionResult<IReadOnlyList<WordPressPost<ProfileFields>>> GetAll() => Ok(store.Content.Profiles);

    [HttpGet("{id:int}")]
    public ActionResult<WordPressPost<ProfileFields>> GetById(int id)
    {
        var item = store.Content.Profiles.FirstOrDefault(item => item.Id == id);
        return item is null ? NotFound() : Ok(item);
    }
}
