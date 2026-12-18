using System.Security.Claims;
using GigHub.Api.Data;
using GigHub.Api.Dtos;
using GigHub.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace GigHub.Api.Controllers;

[ApiController]
[Route("api")]
public class ReviewsController(AppDbContext db) : ControllerBase
{
    private string CurrentUserId => User.FindFirstValue(ClaimTypes.NameIdentifier)!;

    [Authorize(Roles = Roles.Client)]
    [HttpPost("orders/{orderId:int}/review")]
    public async Task<ActionResult<ReviewResponse>> Create(int orderId, CreateReviewRequest request)
    {
        var order = await db.Orders
            .Include(o => o.Review)
            .FirstOrDefaultAsync(o => o.Id == orderId && o.ClientId == CurrentUserId);

        if (order is null)
            return NotFound();

        if (order.Status != OrderStatus.Completed)
            return Conflict(new { message = "You can only review completed orders." });

        if (order.Review is not null)
            return Conflict(new { message = "This order has already been reviewed." });

        var review = new Review
        {
            OrderId = order.Id,
            Rating = request.Rating,
            Comment = request.Comment?.Trim() ?? string.Empty,
        };

        db.Reviews.Add(review);

        try
        {
            await db.SaveChangesAsync();
        }
        catch (DbUpdateException ex)
            when (ex.InnerException is PostgresException { SqlState: PostgresErrorCodes.UniqueViolation })
        {
            return Conflict(new { message = "This order has already been reviewed." });
        }

        var response = await db.Reviews
            .Where(r => r.Id == review.Id)
            .ToResponse()
            .FirstAsync();

        return Created($"/api/reviews/{review.Id}", response);
    }

    // Your turn: GET services/{serviceId:int}/reviews
    [HttpGet("services/{serviceId:int}/reviews")]
    public async Task<ActionResult<List<ReviewResponse>>> GetForService(int serviceId)
    {
        if (!await db.Services.AnyAsync(s => s.Id == serviceId))
            return NotFound();

        var reviews = await db.Reviews
            .Where(r => r.Order.ServiceId == serviceId)
            .OrderByDescending(r => r.CreatedAt)
            .ToResponse()
            .ToListAsync();

        return Ok(reviews);
    }
}