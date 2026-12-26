using AppointmentsApi.Models;

namespace AppointmentsApi.Data;

public interface IAppointmentRepository
{
    Task<IReadOnlyList<Appointment>> GetLatestAsync(int limit, CancellationToken cancellationToken);

    Task<Appointment> CreateAsync(CreateAppointmentRequest request, CancellationToken cancellationToken);
}
