using GigHub.Api.Dtos;
using GigHub.Api.Models;

public static class ServiceMappings
{
    public static IQueryable<ServiceResponse> ToResponse(this IQueryable<Service> query) =>
        query.Select(s => new ServiceResponse(
            s.Id,
            s.Title,
            s.Description,
            s.PriceFrom,
            s.PriceTo,
            s.CategoryId,
            s.Category.Name,
            s.FreelancerId,
            s.Freelancer.DisplayName,
            s.CreatedAt,
            s.Orders
                .Where(o => o.Review != null)
                .Average(o => (double?)o.Review!.Rating),
            s.Orders.Count(o => o.Review != null)));
}