using GigHub.Api.Data;
using Microsoft.EntityFrameworkCore;
using Pgvector;

namespace GigHub.Api.Ai;

public class EmbeddingBackfillService(
    IServiceScopeFactory scopeFactory,
    ILogger<EmbeddingBackfillService> logger) : BackgroundService
{
    private static readonly TimeSpan Interval = TimeSpan.FromSeconds(30);
    private const int BatchSize = 20;

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        using var timer = new PeriodicTimer(Interval);

        do
        {
            try
            {
                await ProcessBatchAsync(stoppingToken);
            }
            catch (Exception ex) when (!stoppingToken.IsCancellationRequested)
            {
                logger.LogWarning(ex, "Embedding backfill batch failed; will retry.");
            }
        }
        while (await timer.WaitForNextTickAsync(stoppingToken));
    }

    private async Task ProcessBatchAsync(CancellationToken ct)
    {
        using var scope = scopeFactory.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var embeddings = scope.ServiceProvider.GetRequiredService<IEmbeddingService>();

        var pending = await db.Services
            .Include(s => s.Category)
            .Where(s => s.Embedding == null)
            .OrderBy(s => s.Id)
            .Take(BatchSize)
            .ToListAsync(ct);

        foreach (var service in pending)
        {
            var text = $"{service.Category.Name}. {service.Description}";
            var values = await embeddings.EmbedDocumentAsync(service.Title, text, ct);
            service.Embedding = new Vector(values);
        }

        if (pending.Count > 0)
        {
            await db.SaveChangesAsync(ct);
            logger.LogInformation("Embedded {Count} services.", pending.Count);
        }
    }
}