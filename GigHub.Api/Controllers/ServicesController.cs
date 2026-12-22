using System.Security.Claims;
using GigHub.Api.Ai;
using GigHub.Api.Data;
using GigHub.Api.Dtos;
using GigHub.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;
using Pgvector.EntityFrameworkCore;
using Pgvector;

namespace GigHub.Api.Controllers;

[ApiController]
[Route("api/services")]
public class ServicesController(AppDbContext db, IListingAssistant assistant, IEmbeddingService embeddings, ILogger<ServicesController> logger, IConfiguration config) : ControllerBase
{
    private string? CurrentUserId => User.FindFirstValue(ClaimTypes.NameIdentifier);

    [HttpGet]
    public async Task<ActionResult<List<ServiceResponse>>> GetAll(int? categoryId)
    {
        var query = db.Services.AsQueryable();

        if (categoryId is not null)
            query = query.Where(s => s.CategoryId == categoryId);

        var services = await query
            .OrderByDescending(s => s.CreatedAt)
            .ToResponse()
            .ToListAsync();

        return Ok(services);
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<ServiceResponse>> GetById(int id)
    {
        var service = await db.Services
            .Where(s => s.Id == id)
            .ToResponse()
            .FirstOrDefaultAsync();

        return service is null ? NotFound() : Ok(service);
    }

    [Authorize(Roles = Roles.Freelancer)]
    [HttpPost]
    public async Task<ActionResult<ServiceResponse>> Create(CreateServiceRequest request)
    {
        if (request.PriceTo < request.PriceFrom)
            return BadRequest(new { message = "PriceTo must be greater than or equal to PriceFrom." });

        if (!await db.Categories.AnyAsync(c => c.Id == request.CategoryId))
            return BadRequest(new { message = "Category does not exist." });

        var service = new Service
        {
            FreelancerId = CurrentUserId!,
            CategoryId = request.CategoryId,
            Title = request.Title.Trim(),
            Description = request.Description.Trim(),
            PriceFrom = request.PriceFrom,
            PriceTo = request.PriceTo,
        };

        db.Services.Add(service);
        await db.SaveChangesAsync();

        var response = await db.Services
            .Where(s => s.Id == service.Id)
            .ToResponse()
            .FirstAsync();

        return CreatedAtAction(nameof(GetById), new { id = service.Id }, response);
    }

    [Authorize(Roles = Roles.Freelancer)]
    [EnableRateLimiting("ai")]
    [HttpPost("assist")]
    public async Task<ActionResult<CleanSuggestion>> Assist(
     AssistRequest request, CancellationToken cancellationToken)
    {
        var categories = await db.Categories
            .Select(c => new CategoryOption(c.Id, c.Name))
            .ToListAsync(cancellationToken);

        try
        {
            var raw = await assistant.SuggestAsync(request.Notes, categories, cancellationToken);
            var clean = ListingSuggestionCleaner.Clean(raw, categories.Select(c => c.Id));
            return Ok(clean);
        }
        catch (AiUnavailableException ex)
        {
            return StatusCode(StatusCodes.Status503ServiceUnavailable, new
            {
                message = "The listing assistant is unavailable right now. You can still write your listing manually.",
                detail = ex.Message,
            });
        }
    }

    [Authorize(Roles = Roles.Freelancer)]
    [HttpPut("{id:int}")]
    public async Task<ActionResult<ServiceResponse>> Update(UpdateServiceRequest request, int id)
    {
        var service = await db.Services.FindAsync(id);

        if (service is null)
        {
            return NotFound();
        }

        if (service.FreelancerId != CurrentUserId)
        {
            return Forbid();
        }

        if (request.PriceTo < request.PriceFrom)
        {
            return BadRequest(new { message = "PriceTo must be greater than or equal to PriceFrom" });
        }

        if (!await db.Categories.AnyAsync(c => c.Id == request.CategoryId))
        {
            return BadRequest(new { message = "Category does not exist" });
        }

        service.Title = request.Title.Trim();
        service.Description = request.Description.Trim();
        service.CategoryId = request.CategoryId;
        service.PriceFrom = request.PriceFrom;
        service.PriceTo = request.PriceTo;
        service.Embedding = null;

        await db.SaveChangesAsync();

        var response = await db.Services
        .Where(s => s.Id == id)
        .ToResponse()
        .FirstAsync();

        return Ok(response);
    }

    [Authorize(Roles = Roles.Freelancer)]
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var service = await db.Services.FindAsync(id);
        if (service is null)
            return NotFound();

        if (service.FreelancerId != CurrentUserId)
            return Forbid();

        if (await db.Orders.AnyAsync(o => o.ServiceId == id))
            return Conflict(new { message = "This service has orders and cannot be deleted." });

        db.Services.Remove(service);
        await db.SaveChangesAsync();

        return NoContent();
    }

    [EnableRateLimiting("search")]
    [HttpGet("search")]
    public async Task<ActionResult<List<ServiceResponse>>> Search(
    [FromQuery] string q, CancellationToken cancellationToken)
    {
        q = q?.Trim() ?? string.Empty;
        if (q.Length is < 3 or > 300)
            return BadRequest(new { message = "Search must be between 3 and 300 characters." });

        try
        {
            var values = await embeddings.EmbedQueryAsync(q, cancellationToken);
            var queryVector = new Vector(values);

            var maxDistance = config.GetValue("Search:MaxDistance", 0.5);

            var results = await db.Services
                .Where(s => s.Embedding != null
                            && s.Embedding.CosineDistance(queryVector) <= maxDistance)
                .OrderBy(s => s.Embedding!.CosineDistance(queryVector))
                .Take(10)
                .ToResponse()
                .ToListAsync(cancellationToken);

            return Ok(results);
        }
        catch (AiUnavailableException ex)
        {
            logger.LogWarning(ex, "Semantic search unavailable; falling back to keyword search.");

            var escaped = q.Replace(@"\", @"\\").Replace("%", @"\%").Replace("_", @"\_");
            var pattern = $"%{escaped}%";

            var results = await db.Services
            .Where(s => EF.Functions.ILike(s.Title, pattern, @"\")
                || EF.Functions.ILike(s.Description, pattern, @"\"))
                .OrderByDescending(s => s.CreatedAt)
                .Take(10)
                .ToResponse()
                .ToListAsync(cancellationToken);

            return Ok(results);
        }
    }
}