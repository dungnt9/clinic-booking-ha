using Npgsql;

namespace AppointmentsApi.Data;

public static class DatabaseServiceCollectionExtensions
{
    /// <summary>
    /// Registers a data source that lists every database node but only uses the one that
    /// accepts writes. After a replica is promoted, the API finds it without a config change.
    /// </summary>
    public static IServiceCollection AddPrimaryDatabase(
        this IServiceCollection services,
        string connectionString)
    {
        services.AddSingleton(_ => new NpgsqlDataSourceBuilder(connectionString).BuildMultiHost());
        services.AddSingleton<NpgsqlDataSource>(provider =>
            provider.GetRequiredService<NpgsqlMultiHostDataSource>()
                .WithTargetSession(TargetSessionAttributes.ReadWrite));

        return services;
    }
}
