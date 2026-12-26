using AppointmentsApi.Models;
using Npgsql;

namespace AppointmentsApi.Data;

public sealed class AppointmentRepository(NpgsqlDataSource dataSource) : IAppointmentRepository
{
    private const string SelectBooked = """
        SELECT id, scheduled_at
        FROM appointments
        WHERE scheduled_at >= $1
          AND scheduled_at < $2
        ORDER BY scheduled_at
        """;

    // The unique constraint decides who gets the time, even when two servers handle two
    // requests at the same moment. Checking first and inserting later would be a race.
    private const string InsertIfFree = """
        INSERT INTO appointments (patient_name, scheduled_at)
        VALUES ($1, $2)
        ON CONFLICT (scheduled_at) DO NOTHING
        RETURNING id, scheduled_at
        """;

    public async Task<IReadOnlyList<BookedSlot>> GetBookedAsync(
        DateTimeOffset from,
        DateTimeOffset to,
        CancellationToken cancellationToken)
    {
        await using var command = dataSource.CreateCommand(SelectBooked);
        command.Parameters.AddWithValue(from.ToUniversalTime());
        command.Parameters.AddWithValue(to.ToUniversalTime());
        await using var reader = await command.ExecuteReaderAsync(cancellationToken);

        var slots = new List<BookedSlot>();
        while (await reader.ReadAsync(cancellationToken))
        {
            slots.Add(ReadSlot(reader));
        }

        return slots;
    }

    public async Task<BookedSlot?> TryCreateAsync(
        CreateAppointmentRequest request,
        CancellationToken cancellationToken)
    {
        await using var command = dataSource.CreateCommand(InsertIfFree);
        command.Parameters.AddWithValue(request.PatientName.Trim());
        command.Parameters.AddWithValue(request.ScheduledAt.ToUniversalTime());
        await using var reader = await command.ExecuteReaderAsync(cancellationToken);

        return await reader.ReadAsync(cancellationToken) ? ReadSlot(reader) : null;
    }

    private static BookedSlot ReadSlot(NpgsqlDataReader reader) => new(
        Id: reader.GetInt64(0),
        ScheduledAt: reader.GetFieldValue<DateTimeOffset>(1));
}
