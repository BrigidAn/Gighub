using System.ComponentModel.DataAnnotations;

namespace GigHub.Api.Dtos;

public record CreateServiceRequest(
    [Required, MaxLength(120)] string Title,
    [Required, MaxLength(2000)] string Description,
    [Range(1, int.MaxValue)] int CategoryId,
    [Range(0, 1_000_000)] decimal PriceFrom,
    [Range(0, 1_000_000)] decimal PriceTo);

public record UpdateServiceRequest(
    [Required, MaxLength(120)] string Title,
    [Required, MaxLength(2000)] string Description,
    [Range(1, int.MaxValue)] int CategoryId,
    [Range(0, 1_000_000)] decimal PriceFrom,
    [Range(0, 1_000_000)] decimal PriceTo);

public record AssistRequest(
    [Required, MinLength(10), MaxLength(1500)] string Notes);

public record ServiceResponse(
    int Id,
    string Title,
    string Description,
    decimal PriceFrom,
    decimal PriceTo,
    int CategoryId,
    string CategoryName,
    string FreelancerId,
    string FreelancerName,
    DateTime CreatedAt,
    double? AverageRating,
    int ReviewCount);