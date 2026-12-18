using System.ComponentModel.DataAnnotations;
using GigHub.Api.Models;

namespace GigHub.Api.Dtos;

public record CreateReviewRequest(
    [Range(1, 5)] int Rating,
    [MaxLength(1000)] string? Comment);

public record ReviewResponse(
    int Id,
    int Rating,
    string Comment,
    string ClientName,
    DateTime CreatedAt);

public static class ReviewMappings
{
    public static IQueryable<ReviewResponse> ToResponse(this IQueryable<Review> query) =>
        query.Select(r => new ReviewResponse(
            r.Id,
            r.Rating,
            r.Comment,
            r.Order.Client.DisplayName,
            r.CreatedAt));
}
