namespace GigHub.Api.Ai;

public record CleanSuggestion(
    string Title,
    string Description,
    int? CategoryId,
    decimal? PriceFrom,
    decimal? PriceTo);

public static class ListingSuggestionCleaner
{
    public static CleanSuggestion Clean(ListingSuggestion raw, IEnumerable<int> validCategoryIds)
    {
        var title = Truncate(raw.Title?.Trim() ?? string.Empty, 120);
        var description = Truncate(raw.Description?.Trim() ?? string.Empty, 2000);

        int? categoryId = validCategoryIds.Contains(raw.CategoryId) ? raw.CategoryId : null;

        var pricesValid = raw.PriceFrom >= 0
                          && raw.PriceTo >= raw.PriceFrom
                          && raw.PriceTo <= 1_000_000;

        return new CleanSuggestion(
            title,
            description,
            categoryId,
            pricesValid ? raw.PriceFrom : null,
            pricesValid ? raw.PriceTo : null);
    }

    private static string Truncate(string value, int max) =>
        value.Length <= max ? value : value[..max];
}