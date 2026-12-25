using Microsoft.AspNetCore.Mvc;
using Portfolio.Api.Models;
using Portfolio.Api.Services;

namespace Portfolio.Api.Controllers;

[ApiController]
[Route("wp-json/wp/v2/envira-gallery")]
public sealed class GalleriesController(PortfolioContentStore store) : ControllerBase
{
    [HttpGet]
    public ActionResult<IReadOnlyList<GalleryPost>> GetAll() => Ok(store.Content.Galleries);

    [HttpGet("{id:int}")]
    public ActionResult<GalleryPost> GetById(int id)
    {
        var item = store.Content.Galleries.FirstOrDefault(item => item.Id == id);
        return item is null ? NotFound() : Ok(item);
    }
}
