using Microsoft.AspNetCore.Mvc;
using Portfolio.Api.Models;
using Portfolio.Api.Services;

namespace Portfolio.Api.Controllers;

[ApiController]
[Route("wp-json/wp/v2/portfolio_item")]
public sealed class PortfolioItemsController(PortfolioContentStore store) : ControllerBase
{
    [HttpGet]
    public ActionResult<IReadOnlyList<WordPressPost<ProjectFields>>> GetAll() => Ok(store.Content.Projects);

    [HttpGet("{id:int}")]
    public ActionResult<WordPressPost<ProjectFields>> GetById(int id)
    {
        var item = store.Content.Projects.FirstOrDefault(item => item.Id == id);
        return item is null ? NotFound() : Ok(item);
    }
}
