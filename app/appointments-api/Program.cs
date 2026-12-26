using AppointmentsApi.Data;
using AppointmentsApi.Endpoints;
using AppointmentsApi.Health;

// The website is in wwwroot next to the executable, whatever directory the process starts in.
var builder = WebApplication.CreateBuilder(new WebApplicationOptions
{
    Args = args,
    ContentRootPath = AppContext.BaseDirectory
});

// systemd supplies DB_CONNECTION from a root-only file written by Ansible.
var connectionString = builder.Configuration["DB_CONNECTION"]
    ?? throw new InvalidOperationException("Environment variable DB_CONNECTION is required.");

builder.Services.AddPrimaryDatabase(connectionString);
builder.Services.AddScoped<IAppointmentRepository, AppointmentRepository>();

builder.Services
    .AddHealthChecks()
    .AddCheck<DatabaseHealthCheck>("database", tags: [HealthTags.Readiness]);

var app = builder.Build();

app.UseDefaultFiles();
app.UseStaticFiles();

app.MapHealthEndpoints();
app.MapAppointmentEndpoints();

app.Run();
