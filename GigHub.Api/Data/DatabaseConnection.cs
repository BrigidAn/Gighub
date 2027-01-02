using Npgsql;

namespace GigHub.Api.Data;

/// <summary>
/// Finds the Postgres connection string. Order: environment variable, then
/// ConnectionStrings:DefaultConnection.
/// </summary>
public static class DatabaseConnection
{
    // Pooled connection, for the app's normal queries.
    public const string PooledVariable = "DATABASE_URL";

    // Direct connection, for migrations. Neon's pooler doesn't keep session state.
    public const string DirectVariable = "DATABASE_URL_UNPOOLED";

    public static string Resolve(IConfiguration config, IHostEnvironment environment, bool forMigrations)
    {
        var variable = forMigrations ? DirectVariable : PooledVariable;

        var url = config[variable];

        if (!string.IsNullOrWhiteSpace(url))
            return FromUrl(url);

        return config.GetConnectionString("DefaultConnection")
            ?? throw new InvalidOperationException(
                $"No database configured. Set {variable} or ConnectionStrings:DefaultConnection.");
    }

    /// <summary>Converts a postgresql:// URL to the key/value format Npgsql needs.</summary>
    public static string FromUrl(string url)
    {
        // Don't include the URL in errors: it contains the password.
        if (!Uri.TryCreate(url, UriKind.Absolute, out var uri)
            || uri.Scheme is not ("postgres" or "postgresql"))
            throw new InvalidOperationException("The database URL must start with postgresql://.");

        var credentials = uri.UserInfo.Split(':', 2);
        var query = System.Web.HttpUtility.ParseQueryString(uri.Query);

        var builder = new NpgsqlConnectionStringBuilder
        {
            Host = uri.Host,
            Port = uri.Port > 0 ? uri.Port : 5432,
            Database = Uri.UnescapeDataString(uri.AbsolutePath.TrimStart('/')),
            Username = Uri.UnescapeDataString(credentials[0]),
            Password = credentials.Length > 1 ? Uri.UnescapeDataString(credentials[1]) : null,
            // PgBouncer shares server connections, so Npgsql must not reset session state on them.
            NoResetOnClose = uri.Host.Contains("-pooler.", StringComparison.Ordinal),
        };

        // "require" encrypts without checking the certificate. Neon's is publicly trusted, so check it.
        if (query["sslmode"] is "require" or "verify-ca" or "verify-full")
            builder.SslMode = SslMode.VerifyFull;

        if (query["channel_binding"] == "require")
            builder.ChannelBinding = ChannelBinding.Require;

        return builder.ConnectionString;
    }

}
