using GigHub.Api.Models;

namespace GigHub.Api.Dtos;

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
            s.CreatedAt));
}