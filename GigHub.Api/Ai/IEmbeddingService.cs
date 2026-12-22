namespace GigHub.Api.Ai;

public interface IEmbeddingService
{
    public const int Dimensions = 768;

    Task<float[]> EmbedDocumentAsync(string title, string text, CancellationToken cancellationToken);
    Task<float[]> EmbedQueryAsync(string query, CancellationToken cancellationToken);
}