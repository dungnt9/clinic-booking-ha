namespace AppointmentsApi.Models;

public sealed record CreateAppointmentRequest(string PatientName, DateTimeOffset ScheduledAt);
