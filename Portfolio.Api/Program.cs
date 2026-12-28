using Portfolio.Api.Services;
using Microsoft.EntityFrameworkCore;
using Portfolio.Api.Data;
using System;
using System.IO;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.

builder.Services.AddControllers();
builder.Services.AddSingleton<PortfolioContentStore>();
builder.Services.AddSingleton<ExperienceStore>();
builder.Services.AddSingleton<TechnologyCatalog>();
builder.Services.AddSingleton<ResumeContentStore>();
builder.Services.AddSingleton<ResumeService>();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();


var connectionString = builder.Configuration.GetConnectionString("PortfolioDb");


if(string.IsNullOrWhiteSpace(connectionString))
{
    throw new InvalidOperationException(
        "PortfolioDb connection string is missing."
    );

}


builder.Services.AddDbContext<AppDbContext>(options =>
{
    options.UseNpgsql(
        connectionString
    );
});


var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();

    if (builder.Configuration.GetValue("OpenBrowserOnStart", true))
    {
        app.Lifetime.ApplicationStarted.Register(() =>
        {
            var address = app.Urls.FirstOrDefault(url => url.StartsWith("http://"))
                ?? app.Urls.FirstOrDefault();

            if (address is null)
            {
                return;
            }

            var swaggerUrl = $"{address.TrimEnd('/')}/swagger";

            try
            {
                System.Diagnostics.Process.Start(new System.Diagnostics.ProcessStartInfo(swaggerUrl)
                {
                    UseShellExecute = true
                });
            }
            catch (Exception exception) when (exception is System.ComponentModel.Win32Exception
                or InvalidOperationException)
            {
                app.Logger.LogWarning(exception, "Could not open the browser. Swagger: {SwaggerUrl}", swaggerUrl);
            }
        });
    }
}

app.UseHttpsRedirection();

app.UseAuthorization();

app.MapControllers();

app.Run();
