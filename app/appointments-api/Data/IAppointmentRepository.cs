using AppointmentsApi.Models;

namespace AppointmentsApi.Data;

public interface IAppointmentRepository
{
    Task<IReadOnlyList<BookedSlot>> GetBookedAsync(
        DateTimeOffset from,
        DateTimeOffset to,
        CancellationToken cancellationToken);

    /// <summary>Books a time. Returns null when it is already taken.</summary>
    Task<BookedSlot?> TryCreateAsync(CreateAppointmentRequest request, CancellationToken cancellationToken);
}
