using GigHub.Api.Models;

namespace GigHub.Tests;

public class OrderTransitionsTests
{
    [Theory]
    [InlineData(OrderStatus.Pending, OrderStatus.Accepted)]
    [InlineData(OrderStatus.Pending, OrderStatus.Declined)]
    [InlineData(OrderStatus.Pending, OrderStatus.Cancelled)]
    [InlineData(OrderStatus.Accepted, OrderStatus.Completed)]
    public void Allowed_transitions_are_permitted(OrderStatus from, OrderStatus to)
    {
        Assert.True(OrderTransitions.CanMove(from, to));
    }

    [Theory]
    [InlineData(OrderStatus.Pending, OrderStatus.Completed)]
    [InlineData(OrderStatus.Accepted, OrderStatus.Pending)]
    [InlineData(OrderStatus.Accepted, OrderStatus.Declined)]
    [InlineData(OrderStatus.Completed, OrderStatus.Cancelled)]
    [InlineData(OrderStatus.Declined, OrderStatus.Accepted)]
    [InlineData(OrderStatus.Cancelled, OrderStatus.Pending)]
    public void Disallowed_transitions_are_rejected(OrderStatus from, OrderStatus to)
    {
        Assert.False(OrderTransitions.CanMove(from, to));
    }
}