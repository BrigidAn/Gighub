namespace GigHub.Api.Models;

public static class OrderTransitions
{
    private static readonly Dictionary<OrderStatus, OrderStatus[]> Allowed = new()
    {
        [OrderStatus.Pending] = [OrderStatus.Accepted, OrderStatus.Declined, OrderStatus.Cancelled],
        [OrderStatus.Accepted] = [OrderStatus.Completed],
        [OrderStatus.Declined] = [],
        [OrderStatus.Completed] = [],
        [OrderStatus.Cancelled] = [],
    };

    public static bool CanMove(OrderStatus from, OrderStatus to) =>
        Allowed.TryGetValue(from, out var targets) && targets.Contains(to);
}