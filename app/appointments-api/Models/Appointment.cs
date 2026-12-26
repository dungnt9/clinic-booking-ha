namespace AppointmentsApi.Models;

public sealed record Appointment(
    long Id,
    string PatientName,
    DateTimeOffset ScheduledAt,
    DateTimeOffset CreatedAt);
