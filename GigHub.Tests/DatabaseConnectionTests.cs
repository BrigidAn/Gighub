using GigHub.Api.Data;
using Npgsql;

namespace GigHub.Tests;

public class DatabaseConnectionTests
{
    [Fact]
    public void FromUrl_maps_a_pooled_neon_url()
    {
        var result = new NpgsqlConnectionStringBuilder(DatabaseConnection.FromUrl(
            "postgresql://app:p%40ss%3Aword@ep-x-pooler.eu.neon.tech/neondb?channel_binding=require&sslmode=require"));

        Assert.Equal("ep-x-pooler.eu.neon.tech", result.Host);
        Assert.Equal(5432, result.Port);
        Assert.Equal("neondb", result.Database);
        Assert.Equal("app", result.Username);
        Assert.Equal("p@ss:word", result.Password);
        Assert.Equal(SslMode.VerifyFull, result.SslMode);
        Assert.Equal(ChannelBinding.Require, result.ChannelBinding);
        Assert.True(result.NoResetOnClose);
    }

    [Fact]
    public void FromUrl_keeps_defaults_for_a_local_url()
    {
        var result = new NpgsqlConnectionStringBuilder(
            DatabaseConnection.FromUrl("postgres://u:p@localhost:5433/db"));

        Assert.Equal(5433, result.Port);
        Assert.Equal(SslMode.Prefer, result.SslMode);
        Assert.False(result.NoResetOnClose);
    }

    [Fact]
    public void FromUrl_does_not_leak_the_password_in_errors()
    {
        var error = Assert.Throws<InvalidOperationException>(
            () => DatabaseConnection.FromUrl("mysql://u:hunter2@host/db"));

        Assert.DoesNotContain("hunter2", error.Message);
    }
}
