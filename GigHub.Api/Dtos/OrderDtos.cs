using System.ComponentModel.DataAnnotations;
using GigHub.Api.Models;

namespace GigHub.Api.Dtos;

public record CreateOrderRequest(
    [Range(1, int.MaxValue)] int ServiceId,
    [Range(0, 1_000_000)] decimal AgreedPrice);

public record OrderResponse(
    int Id,
    int ServiceId,
    string ServiceTitle,
    string ClientId,
    string ClientName,
    string FreelancerId,
    string FreelancerName,
    OrderStatus Status,
    decimal AgreedPrice,
    DateTime CreatedAt,
    bool HasReview);

public static class OrderMappings
{
    public static IQueryable<OrderResponse> ToResponse(this IQueryable<Order> query) =>
        query.Select(o => new OrderResponse(
            o.Id,
            o.ServiceId,
            o.Service.Title,
            o.ClientId,
            o.Client.DisplayName,
            o.Service.FreelancerId,
            o.Service.Freelancer.DisplayName,
            o.Status,
            o.AgreedPrice,
            o.CreatedAt,
            o.Review != null));
}