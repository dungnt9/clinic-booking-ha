using AppointmentsApi.Data;
using AppointmentsApi.Models;

namespace AppointmentsApi.Endpoints;

public static class AppointmentEndpoints
{
    private const int LatestLimit = 50;

    public static IEndpointRouteBuilder MapAppointmentEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/appointments");

        group.MapGet("/", GetLatest);
        group.MapPost("/", Create);

        return app;
    }

    private static async Task<IResult> GetLatest(
        IAppointmentRepository appointments,
        CancellationToken cancellationToken)
    {
        var result = await appointments.GetLatestAsync(LatestLimit, cancellationToken);
        return Results.Ok(result);
    }

    private static async Task<IResult> Create(
        CreateAppointmentRequest request,
        IAppointmentRepository appointments,
        CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(request.PatientName))
        {
            return Results.BadRequest(new { error = "patientName is required" });
        }

        // The id is returned only after the commit, so a client can later prove which
        // confirmed appointments survived a database failover.
        var created = await appointments.CreateAsync(request, cancellationToken);
        return Results.Json(created, statusCode: StatusCodes.Status201Created);
    }
}
