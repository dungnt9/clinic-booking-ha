using AppointmentsApi.Models;
using Npgsql;

namespace AppointmentsApi.Data;

public sealed class AppointmentRepository(NpgsqlDataSource dataSource) : IAppointmentRepository
{
    private const string SelectLatest = """
        SELECT id, patient_name, scheduled_at, created_at
        FROM appointments
        ORDER BY id DESC
        LIMIT $1
        """;

    private const string Insert = """
        INSERT INTO appointments (patient_name, scheduled_at)
        VALUES ($1, $2)
        RETURNING id, patient_name, scheduled_at, created_at
        """;

    public async Task<IReadOnlyList<Appointment>> GetLatestAsync(int limit, CancellationToken cancellationToken)
    {
        await using var command = dataSource.CreateCommand(SelectLatest);
        command.Parameters.AddWithValue(limit);
        await using var reader = await command.ExecuteReaderAsync(cancellationToken);

        var appointments = new List<Appointment>();
        while (await reader.ReadAsync(cancellationToken))
        {
            appointments.Add(ReadAppointment(reader));
        }

        return appointments;
    }

    public async Task<Appointment> CreateAsync(
        CreateAppointmentRequest request,
        CancellationToken cancellationToken)
    {
        await using var command = dataSource.CreateCommand(Insert);
        command.Parameters.AddWithValue(request.PatientName);
        command.Parameters.AddWithValue(request.ScheduledAt.ToUniversalTime());
        await using var reader = await command.ExecuteReaderAsync(cancellationToken);

        await reader.ReadAsync(cancellationToken);
        return ReadAppointment(reader);
    }

    private static Appointment ReadAppointment(NpgsqlDataReader reader) => new(
        Id: reader.GetInt64(0),
        PatientName: reader.GetString(1),
        ScheduledAt: reader.GetFieldValue<DateTimeOffset>(2),
        CreatedAt: reader.GetFieldValue<DateTimeOffset>(3));
}
