using GigHub.Api.Ai;
using GigHub.Api.Models;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace GigHub.Api.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options)
    : IdentityDbContext<AppUser>(options)
{
    public DbSet<Category> Categories => Set<Category>();
    public DbSet<Service> Services => Set<Service>();
    public DbSet<Order> Orders => Set<Order>();
    public DbSet<Review> Reviews => Set<Review>();

    protected override void OnModelCreating(ModelBuilder builder)
    {
        builder.HasPostgresExtension("vector");
        base.OnModelCreating(builder);

        builder.Entity<Service>(e =>
        {
            e.Property(s => s.Title).HasMaxLength(120);
            e.Property(s => s.PriceFrom).HasPrecision(10, 2);
            e.Property(s => s.PriceTo).HasPrecision(10, 2);
            e.Property(s => s.Embedding).HasColumnType($"vector({IEmbeddingService.Dimensions})");

            e.HasIndex(s => s.Embedding)
                .HasMethod("hnsw")
                .HasOperators("vector_cosine_ops");
        });

        builder.Entity<Order>(e =>
        {
            e.Property(o => o.AgreedPrice).HasPrecision(10, 2);
            e.Property(o => o.Status).HasConversion<string>().HasMaxLength(20);

            e.HasOne(o => o.Client)
                .WithMany(u => u.Orders)
                .HasForeignKey(o => o.ClientId)
                .OnDelete(DeleteBehavior.Restrict);

            e.HasOne(o => o.Service)
                .WithMany(s => s.Orders)
                .HasForeignKey(o => o.ServiceId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        builder.Entity<Review>(e =>
        {
            e.HasOne(r => r.Order)
                .WithOne(o => o.Review)
                .HasForeignKey<Review>(r => r.OrderId);

            e.ToTable(t => t.HasCheckConstraint(
                "CK_Review_Rating", "\"Rating\" BETWEEN 1 AND 5"));
        });

        builder.Entity<Category>().HasData(
            new Category { Id = 1, Name = "Design" },
            new Category { Id = 2, Name = "Web Development" },
            new Category { Id = 3, Name = "Writing" },
            new Category { Id = 4, Name = "Marketing" },
            new Category { Id = 5, Name = "Video & Animation" }
        );
    }
}