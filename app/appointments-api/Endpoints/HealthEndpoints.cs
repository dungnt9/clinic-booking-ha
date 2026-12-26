using AppointmentsApi.Health;
using Microsoft.AspNetCore.Diagnostics.HealthChecks;

namespace AppointmentsApi.Endpoints;

public static class HealthEndpoints
{
    public static IEndpointRouteBuilder MapHealthEndpoints(this IEndpointRouteBuilder app)
    {
        // Is the process alive? Ignores the database: restarting the API would not fix it.
        app.MapHealthChecks("/healthz", new HealthCheckOptions
        {
            Predicate = _ => false
        });

        // Can this server take traffic? HAProxy removes it from rotation while this fails.
        app.MapHealthChecks("/readyz", new HealthCheckOptions
        {
            Predicate = check => check.Tags.Contains(HealthTags.Readiness)
        });

        return app;
    }
}
