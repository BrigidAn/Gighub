using System.Net.Http.Json;
using Microsoft.Extensions.Options;

namespace GigHub.Api.Ai;

public class GeminiEmbeddingService(
    HttpClient http,
    IOptions<GeminiOptions> options,
    ILogger<GeminiEmbeddingService> logger) : IEmbeddingService
{
    private readonly GeminiOptions _options = options.Value;

    public Task<float[]> EmbedDocumentAsync(string title, string text, CancellationToken ct) =>
        EmbedAsync($"title: {title} | text: {text}", ct);

    public Task<float[]> EmbedQueryAsync(string query, CancellationToken ct) =>
        EmbedAsync($"task: search result | query: {query}", ct);

    private async Task<float[]> EmbedAsync(string text, CancellationToken ct)
    {
        var body = new
        {
            model = $"models/{_options.EmbeddingModel}",
            content = new { parts = new[] { new { text } } },
            output_dimensionality = IEmbeddingService.Dimensions,
        };

        using var request = new HttpRequestMessage(
            HttpMethod.Post, $"v1beta/models/{_options.EmbeddingModel}:embedContent")
        {
            Content = JsonContent.Create(body),
        };
        request.Headers.Add("x-goog-api-key", _options.ApiKey);

        try
        {
            using var response = await http.SendAsync(request, ct);

            if (!response.IsSuccessStatusCode)
            {
                var error = await response.Content.ReadAsStringAsync(ct);
                logger.LogWarning("Gemini embedding returned {Status}: {Error}", response.StatusCode, error);
                throw new AiUnavailableException("The embedding service returned an error.");
            }

            var result = await response.Content.ReadFromJsonAsync<EmbedResponse>(ct);
            var values = result?.Embedding?.Values;

            if (values is null || values.Length != IEmbeddingService.Dimensions)
                throw new AiUnavailableException("The embedding response was not in the expected format.");

            return values;
        }
        catch (TaskCanceledException ex) when (!ct.IsCancellationRequested)
        {
            throw new AiUnavailableException("The embedding service took too long.", ex);
        }
        catch (HttpRequestException ex)
        {
            throw new AiUnavailableException("The embedding service could not be reached.", ex);
        }
    }

    private record EmbedResponse(EmbeddingValues? Embedding);
    private record EmbeddingValues(float[]? Values);
}