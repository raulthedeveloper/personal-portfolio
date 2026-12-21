using Microsoft.AspNetCore.Mvc;
using Portfolio.APi.Models;
using Portfolio.APi.Services;

namespace Portfolio.APi.Controllers;

[ApiController]
[Route("wp-json/wp/v2/testimonials")]
public sealed class TestimonialsController(PortfolioContentStore store) : ControllerBase
{
    [HttpGet]
    public ActionResult<IReadOnlyList<WordPressPost<TestimonialFields>>> GetAll() => Ok(store.Content.Testimonials);

    [HttpGet("{id:int}")]
    public ActionResult<WordPressPost<TestimonialFields>> GetById(int id)
    {
        var item = store.Content.Testimonials.FirstOrDefault(item => item.Id == id);
        return item is null ? NotFound() : Ok(item);
    }
}
