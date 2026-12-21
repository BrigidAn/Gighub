using GigHub.Api.Ai;
using Microsoft.IdentityModel.Tokens;

namespace GigHub.Tests;

public class ListingSuggestionCleanerTests
{
    [Fact]
    public void Unknown_category_becomes_null()
    {
        var raw = new ListingSuggestion("Logo design", "Desc", 99, 800, 2500);

        var clean = ListingSuggestionCleaner.Clean(raw, [1, 2, 3]);

        Assert.Null(clean.CategoryId);
        Assert.Equal("Logo design", clean.Title);
    }

    [Fact]
    public void Valid_suggestion_keeps_all_values()
    {
        var raw = new ListingSuggestion("Website builder", "A web builder", 1, 200, 3000);

        var clean = ListingSuggestionCleaner.Clean(raw, [1, 2, 3]);

        Assert.Equal("Website builder", clean.Title);
        Assert.Equal("A web builder", clean.Description);
        Assert.Equal(1, clean.CategoryId);
        Assert.Equal(200, clean.PriceFrom);
        Assert.Equal(3000, clean.PriceTo);
    }

    [Fact]
    public void PriceTo_below_PriceFrom_clears_both_prices()
    {
        var raw = new ListingSuggestion(
            Title: "Logo design",
            Description: "Desc",
            CategoryId: 1,
            PriceFrom: 3000,
            PriceTo: 500);

        var clean = ListingSuggestionCleaner.Clean(raw, [1, 2, 3]);

        Assert.Null(clean.PriceFrom);
        Assert.Null(clean.PriceTo);
        Assert.Equal("Logo design", clean.Title);
        Assert.Equal(1, clean.CategoryId);
    }

    [Fact]
    public void Negative_price_clears_both_prices()
    {
        var raw = new ListingSuggestion(
            Title: "Logo Design",
            Description: "Desc",
            CategoryId: 1,
            PriceFrom: -100,
            PriceTo: 500);

        var clean = ListingSuggestionCleaner.Clean(raw, [1, 2, 3]);

        Assert.Null(clean.PriceFrom);
        Assert.Null(clean.PriceTo);
        Assert.Equal("Logo Design", clean.Title);
        Assert.Equal(1, clean.CategoryId);
    }

    [Fact]
    public void Long_title_is_truncated_to_120_characters()
    {
        var raw = new ListingSuggestion(
            Title: new string('a', 200),
            Description: "Desc",
            CategoryId: 1,
            PriceFrom: 300,
            PriceTo: 400);

        var clean = ListingSuggestionCleaner.Clean(raw, [1, 2, 3]);

        Assert.Equal(1, clean.CategoryId);
        Assert.Equal(120, clean.Title.Length);
    }
}
