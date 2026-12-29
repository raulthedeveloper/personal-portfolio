using Portfolio.Api.Services.Imports;
using Portfolio.Api.Services;
using Microsoft.EntityFrameworkCore;
using Portfolio.Api.Data;
using System;
using System.IO;

var importTechnologies = args.Contains("--import-technologies", StringComparer.Ordinal);
var applicationArgs = args.Where(argument => argument != "--import-technologies").ToArray();
var builder = WebApplication.CreateBuilder(applicationArgs);

if (importTechnologies)
{
    if (!builder.Environment.IsDevelopment())
    {
        Console.Error.WriteLine("Technology import is only available in Development. No import was attempted.");
        Environment.ExitCode = 2;
        return;
    }

    // Keep database exception details and connection information out of CLI output.
    builder.Logging.AddFilter("Microsoft.EntityFrameworkCore", LogLevel.None);
    builder.Logging.AddFilter("Npgsql", LogLevel.None);
}

// Add services to the container.

builder.Services.AddControllers();
builder.Services.AddSingleton<PortfolioContentStore>();
builder.Services.AddSingleton<ExperienceStore>();
builder.Services.AddSingleton<TechnologyCatalog>();
builder.Services.AddSingleton<ResumeContentStore>();
builder.Services.AddSingleton<ResumeService>();
builder.Services.AddScoped<TechnologyImportService>();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();


var connectionString = builder.Configuration.GetConnectionString("PortfolioDb");


if(string.IsNullOrWhiteSpace(connectionString))
{
    if (importTechnologies)
    {
        Console.Error.WriteLine("Technology import failed: PortfolioDb connection string is missing.");
        Environment.ExitCode = 1;
        return;
    }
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

if (importTechnologies)
{
    await using (app)
    {
        Environment.ExitCode = await RunTechnologyImportAsync(app.Services);
    }
    return;
}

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


static async Task<int> RunTechnologyImportAsync(IServiceProvider services)
{
    await using var scope = services.CreateAsyncScope();
    try
    {
        var importer = scope.ServiceProvider.GetRequiredService<TechnologyImportService>();
        var result = await importer.ImportAsync();
        Console.WriteLine($"Categories: inserted={result.InsertedCategories}, skipped={result.SkippedCategories}, conflicting={result.Conflicts.Count(conflict => conflict.RecordType == "category")}.");
        Console.WriteLine($"Technologies: inserted={result.InsertedTechnologies}, skipped={result.SkippedTechnologies}, conflicting={result.Conflicts.Count(conflict => conflict.RecordType == "technology")}.");
        Console.WriteLine($"Total: inserted={result.Inserted}, skipped={result.Skipped}, conflicting={result.Conflicting}.");
        foreach (var conflict in result.Conflicts)
            Console.Error.WriteLine($"Conflict: {conflict.RecordType} ID '{conflict.Id}' differs in {string.Join(", ", conflict.Fields)}.");
        if (result.Conflicting > 0)
            Console.Error.WriteLine("Import rejected. No records were inserted or overwritten.");
        return result.Conflicting > 0 ? 1 : 0;
    }
    catch (TechnologyImportValidationException exception)
    {
        Console.Error.WriteLine("Catalog validation failed. No database changes were attempted.");
        foreach (var error in exception.Errors) Console.Error.WriteLine(error);
        Console.WriteLine("Total: inserted=0, skipped=0, conflicting=0 (validation failed).");
        return 2;
    }
    catch (Exception exception)
    {
        // A transport failure during commit can leave the outcome uncertain; rerunning is safe.
        Console.Error.WriteLine($"Technology import failed ({exception.GetType().Name}); completion was not confirmed.");
        Console.Error.WriteLine("Check the source file, database connection and existing migrations, then rerun. Identical rows will be skipped.");
        return 1;
    }
}
