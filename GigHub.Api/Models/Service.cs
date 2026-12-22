using Pgvector;

namespace GigHub.Api.Models;

public class Service
{
    public int Id { get; set; }

    public string FreelancerId { get; set; } = string.Empty;
    public AppUser Freelancer { get; set; } = null!;

    public int CategoryId { get; set; }
    public Category Category { get; set; } = null!;

    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public decimal PriceFrom { get; set; }
    public decimal PriceTo { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public List<Order> Orders { get; set; } = [];
    public Vector? Embedding { get; set; }
}