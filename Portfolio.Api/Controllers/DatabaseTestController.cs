
using System;
using System.Net;
using Microsoft.AspNetCore.Mvc;
using Portfolio.Api.Data;

namespace Portfolio.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class DatabaseTestController : ControllerBase
{
    private readonly AppDbContext _context;

    public DatabaseTestController(AppDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    public async Task<IActionResult> TestConnection()
    {
        bool connected = await _context.Database.CanConnectAsync();

        if (connected)
        {
            return Ok(new { connected = true});
        }

        return StatusCode(503, new { connected = false });
    }

} 