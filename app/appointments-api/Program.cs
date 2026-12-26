using AppointmentsApi.Data;
using AppointmentsApi.Endpoints;
using AppointmentsApi.Health;

var builder = WebApplication.CreateBuilder(args);

// systemd supplies DB_CONNECTION from a root-only file written by Ansible.
var connectionString = builder.Configuration["DB_CONNECTION"]
    ?? throw new InvalidOperationException("Environment variable DB_CONNECTION is required.");

builder.Services.AddPrimaryDatabase(connectionString);
builder.Services.AddScoped<IAppointmentRepository, AppointmentRepository>();

builder.Services
    .AddHealthChecks()
    .AddCheck<DatabaseHealthCheck>("database", tags: [HealthTags.Readiness]);

var app = builder.Build();

app.MapHealthEndpoints();
app.MapAppointmentEndpoints();

app.Run();
