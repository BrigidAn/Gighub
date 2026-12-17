using Microsoft.AspNetCore.Identity;

namespace GigHub.Api.Models;

public class AppUser : IdentityUser
{
    public string DisplayName { get; set; } = string.Empty;

    public List<Service> Services { get; set; } = [];
    public List<Order> Orders { get; set; } = [];
}