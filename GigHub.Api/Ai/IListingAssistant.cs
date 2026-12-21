namespace GigHub.Api.Ai;

public record CategoryOption(int Id, string Name);

public record ListingSuggestion(
    string Title,
    string Description,
    int CategoryId,
    decimal PriceFrom,
    decimal PriceTo);
public interface IListingAssistant
{
    Task<ListingSuggestion> SuggestAsync(
        string notes,
        IReadOnlyList<CategoryOption> categories,
        CancellationToken cancellationToken);
}

public class AiUnavailableException(string message, Exception? inner = null) : Exception(message, inner);
