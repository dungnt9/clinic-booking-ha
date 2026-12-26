namespace AppointmentsApi.Models;

/// <summary>A taken time. Deliberately has no patient name, because the list is public.</summary>
public sealed record BookedSlot(long Id, DateTimeOffset ScheduledAt);
