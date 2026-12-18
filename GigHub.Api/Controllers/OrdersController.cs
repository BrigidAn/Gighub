using System.Security.Claims;
using GigHub.Api.Data;
using GigHub.Api.Dtos;
using GigHub.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace GigHub.Api.Controllers;

[ApiController]
[Route("api/orders")]
[Authorize]
public class OrdersController(AppDbContext db) : ControllerBase
{
    private string CurrentUserId => User.FindFirstValue(ClaimTypes.NameIdentifier)!;

    [Authorize(Roles = Roles.Client)]
    [HttpPost]
    public async Task<ActionResult<OrderResponse>> Create(CreateOrderRequest request)
    {
        var service = await db.Services.FindAsync(request.ServiceId);
        if (service is null)
            return NotFound(new { message = "Service not found." });

        if (request.AgreedPrice < service.PriceFrom || request.AgreedPrice > service.PriceTo)
            return BadRequest(new { message = $"Price must be between {service.PriceFrom} and {service.PriceTo}." });

        var order = new Order
        {
            ServiceId = service.Id,
            ClientId = CurrentUserId,
            AgreedPrice = request.AgreedPrice,
        };

        db.Orders.Add(order);
        await db.SaveChangesAsync();

        var response = await db.Orders.Where(o => o.Id == order.Id).ToResponse().FirstAsync();
        return CreatedAtAction(nameof(GetById), new { id = order.Id }, response);
    }

    [HttpGet("mine")]
    public async Task<ActionResult<List<OrderResponse>>> GetMine()
    {
        var query = User.IsInRole(Roles.Freelancer)
            ? db.Orders.Where(o => o.Service.FreelancerId == CurrentUserId)
            : db.Orders.Where(o => o.ClientId == CurrentUserId);

        var orders = await query
            .OrderByDescending(o => o.CreatedAt)
            .ToResponse()
            .ToListAsync();

        return Ok(orders);
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<OrderResponse>> GetById(int id)
    {
        var order = await db.Orders
            .Where(o => o.Id == id &&
                        (o.ClientId == CurrentUserId || o.Service.FreelancerId == CurrentUserId))
            .ToResponse()
            .FirstOrDefaultAsync();

        return order is null ? NotFound() : Ok(order);
    }

    [Authorize(Roles = Roles.Freelancer)]
    [HttpPost("{id:int}/accept")]
    public Task<IActionResult> Accept(int id) =>
        ChangeStatus(id, OrderStatus.Accepted, actorIsFreelancer: true);

    [Authorize(Roles = Roles.Freelancer)]
    [HttpPost("{id:int}/decline")]
    public Task<IActionResult> Decline(int id) =>
    ChangeStatus(id, OrderStatus.Declined, actorIsFreelancer: true);

    [Authorize(Roles = Roles.Freelancer)]
    [HttpPost("{id:int}/complete")]
    public Task<IActionResult> Complete(int id) =>
    ChangeStatus(id, OrderStatus.Completed, actorIsFreelancer: true);

    [Authorize(Roles = Roles.Client)]
    [HttpPost("{id:int}/cancel")]
    public Task<IActionResult> Cancel(int id) =>
    ChangeStatus(id, OrderStatus.Cancelled, actorIsFreelancer: false);

    private async Task<IActionResult> ChangeStatus(int id, OrderStatus next, bool actorIsFreelancer)
    {
        var order = await db.Orders
            .Include(o => o.Service)
            .FirstOrDefaultAsync(o => o.Id == id);

        if (order is null)
            return NotFound();

        var isParticipant = actorIsFreelancer
            ? order.Service.FreelancerId == CurrentUserId
            : order.ClientId == CurrentUserId;

        if (!isParticipant)
            return NotFound();

        if (!OrderTransitions.CanMove(order.Status, next))
            return Conflict(new { message = $"Cannot change an order from {order.Status} to {next}." });

        order.Status = next;
        await db.SaveChangesAsync();

        var response = await db.Orders.Where(o => o.Id == id).ToResponse().FirstAsync();
        return Ok(response);
    }
}