using AppointmentsApi.Data;
using AppointmentsApi.Models;

namespace AppointmentsApi.Endpoints;

public static class AppointmentEndpoints
{
    private const int MaxPatientNameLength = 100;

    private static readonly TimeSpan DefaultRange = TimeSpan.FromDays(7);
    private static readonly TimeSpan MaxRange = TimeSpan.FromDays(31);

    public static IEndpointRouteBuilder MapAppointmentEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/appointments");

        group.MapGet("/", GetBooked);
        group.MapPost("/", Create);

        return app;
    }

    private static async Task<IResult> GetBooked(
        DateTimeOffset? from,
        DateTimeOffset? to,
        IAppointmentRepository appointments,
        CancellationToken cancellationToken)
    {
        var start = from ?? DateTimeOffset.UtcNow;
        var end = to ?? start + DefaultRange;

        if (end <= start || end - start > MaxRange)
        {
            return Results.BadRequest(new { error = $"to must be within {MaxRange.Days} days after from" });
        }

        var result = await appointments.GetBookedAsync(start, end, cancellationToken);
        return Results.Ok(result);
    }

    private static async Task<IResult> Create(
        CreateAppointmentRequest request,
        IAppointmentRepository appointments,
        CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(request.PatientName) || request.PatientName.Length > MaxPatientNameLength)
        {
            return Results.BadRequest(new { error = $"patientName is required, up to {MaxPatientNameLength} characters" });
        }

        // The id is returned only after the commit, so a client can later prove which
        // confirmed appointments survived a database failover.
        var created = await appointments.TryCreateAsync(request, cancellationToken);

        return created is null
            ? Results.Conflict(new { error = "This time is already booked" })
            : Results.Json(created, statusCode: StatusCodes.Status201Created);
    }
}
