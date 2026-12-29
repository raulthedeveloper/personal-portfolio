using System.Diagnostics;
using System.Text.Json;
using System.Text.Json.Nodes;
using Microsoft.AspNetCore.Hosting;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.FileProviders;
using Npgsql;
using Portfolio.Api.Data;
using Portfolio.Api.Entities;
using Portfolio.Api.Models;
using Portfolio.Api.Services.Imports;

var connection = Environment.GetEnvironmentVariable("IMPORT_TEST_CONNECTION_STRING");
if (string.IsNullOrWhiteSpace(connection))
{
    Console.Error.WriteLine("Set IMPORT_TEST_CONNECTION_STRING to an isolated portfolio_import_test_* database on loopback.");
    Environment.ExitCode = 2;
    return;
}

var settings = new NpgsqlConnectionStringBuilder(connection);
if (settings.Database is null || !settings.Database.StartsWith("portfolio_import_test_", StringComparison.Ordinal)
    || settings.Host is not ("127.0.0.1" or "localhost"))
{
    Console.Error.WriteLine("Refusing to test against a non-test database. No tests were run.");
    Environment.ExitCode = 2;
    return;
}

var repository = Path.GetFullPath(Path.Combine(AppContext.BaseDirectory, "../../../../../"));
var sourcePath = Path.Combine(repository, "Portfolio.Api", "Content", "technologies.json");
var source = await File.ReadAllTextAsync(sourcePath);
var options = new JsonSerializerOptions(JsonSerializerDefaults.Web);
var catalog = JsonSerializer.Deserialize<TechnologyCatalogDto>(source, options)!;
var directory = Path.Combine(Path.GetTempPath(), "portfolio-import-tests-" + Guid.NewGuid().ToString("N"));
Directory.CreateDirectory(Path.Combine(directory, "Content"));
var inputPath = Path.Combine(directory, "Content", "technologies.json");
var environment = new TestEnvironment { ContentRootPath = directory };
var dbOptions = new DbContextOptionsBuilder<AppDbContext>().UseNpgsql(connection).Options;
var configuration = new DirectoryInfo(AppContext.BaseDirectory).Parent!.Name;
var apiDll = Path.Combine(repository, "Portfolio.Api", "bin", configuration, "net10.0", "Portfolio.Api.dll");
var passed = 0;

AppDbContext OpenDatabase() => new(dbOptions);
async Task ResetAsync()
{
    await using var database = OpenDatabase();
    await database.Technologies.ExecuteDeleteAsync();
    await database.TechnologyCategories.ExecuteDeleteAsync();
    await File.WriteAllTextAsync(inputPath, source);
}

async Task<TechnologyImportResult> ImportAsync()
{
    await using var database = OpenDatabase();
    return await new TechnologyImportService(database, environment).ImportAsync();
}

async Task<string> SnapshotAsync()
{
    await using var database = OpenDatabase();
    var categories = await database.TechnologyCategories.OrderBy(item => item.Id)
        .Select(item => new { item.Id, item.Name }).ToArrayAsync();
    var technologies = await database.Technologies.OrderBy(item => item.Id)
        .Select(item => new { item.Id, item.Name, item.CategoryId }).ToArrayAsync();
    return JsonSerializer.Serialize(new { categories, technologies });
}

void Check(bool condition, string message)
{
    if (!condition) throw new TestFailureException(message);
}

async Task RunAsync(string name, Func<Task> test)
{
    await ResetAsync();
    await test();
    passed++;
    Console.WriteLine("PASS: " + name);
}

async Task<(int ExitCode, string Output)> RunCliAsync(string environmentName)
{
    var start = new ProcessStartInfo("dotnet")
    {
        WorkingDirectory = directory,
        RedirectStandardOutput = true,
        RedirectStandardError = true,
        UseShellExecute = false
    };
    foreach (var argument in new[] { apiDll, "--import-technologies", "--contentRoot", directory })
        start.ArgumentList.Add(argument);
    start.Environment["ASPNETCORE_ENVIRONMENT"] = environmentName;
    start.Environment["DOTNET_ENVIRONMENT"] = environmentName;
    start.Environment["ConnectionStrings__PortfolioDb"] = connection;
    using var process = Process.Start(start)!;
    var stdout = process.StandardOutput.ReadToEndAsync();
    var stderr = process.StandardError.ReadToEndAsync();
    using var timeout = new CancellationTokenSource(TimeSpan.FromSeconds(20));
    try { await process.WaitForExitAsync(timeout.Token); }
    catch { process.Kill(entireProcessTree: true); throw; }
    var output = await stdout + await stderr;
    Check(!output.Contains(connection, StringComparison.Ordinal)
        && !output.Contains(settings.Password ?? "UNSET_PASSWORD_MARKER", StringComparison.Ordinal),
        "CLI output exposed connection information.");
    Check(!output.Contains("Now listening on:", StringComparison.Ordinal), "Import mode started the web server.");
    return (process.ExitCode, output);
}

try
{
    await using (var database = OpenDatabase()) await database.Database.MigrateAsync();

    await RunAsync("first import preserves every ID, name, and relationship", async () =>
    {
        var result = await ImportAsync();
        Check(result.InsertedCategories == catalog.Categories.Count && result.InsertedTechnologies == catalog.Technologies.Count
            && result.Skipped == 0 && result.Conflicting == 0, "Incorrect first-import totals.");
        await using var database = OpenDatabase();
        var categories = await database.TechnologyCategories.ToDictionaryAsync(item => item.Id);
        var technologies = await database.Technologies.ToDictionaryAsync(item => item.Id);
        Check(categories.Count == catalog.Categories.Count && technologies.Count == catalog.Technologies.Count, "Unexpected database totals.");
        Check(catalog.Categories.All(item => categories[item.Id].Name == item.Name), "Category content changed.");
        Check(catalog.Technologies.All(item => technologies[item.Id].Name == item.Name
            && technologies[item.Id].CategoryId == item.CategoryId), "Technology content or references changed.");
    });

    await RunAsync("identical reruns skip every row without changing content", async () =>
    {
        await ImportAsync();
        var before = await SnapshotAsync();
        var result = await ImportAsync();
        Check(result.Inserted == 0 && result.Skipped == catalog.Categories.Count + catalog.Technologies.Count
            && result.Conflicting == 0, "Rerun was not idempotent.");
        Check(before == await SnapshotAsync(), "Identical content was modified.");
    });

    await RunAsync("partial imports insert only missing rows and preserve unrelated content", async () =>
    {
        var category = catalog.Categories[0];
        var technology = catalog.Technologies.First(item => item.CategoryId == category.Id);
        await using (var database = OpenDatabase())
        {
            database.TechnologyCategories.AddRange(
                new TechnologyCategory { Id = category.Id, Name = category.Name },
                new TechnologyCategory { Id = "unrelated-category", Name = "Existing unrelated category" });
            database.Technologies.AddRange(
                new Technology { Id = technology.Id, Name = technology.Name, CategoryId = technology.CategoryId },
                new Technology { Id = "unrelated-technology", Name = "Existing unrelated technology", CategoryId = "unrelated-category" });
            await database.SaveChangesAsync();
        }
        var result = await ImportAsync();
        Check(result.Skipped == 2 && result.Inserted == catalog.Categories.Count + catalog.Technologies.Count - 2, "Incorrect partial-import totals.");
        await using var verify = OpenDatabase();
        Check((await verify.Technologies.FindAsync("unrelated-technology"))!.Name == "Existing unrelated technology", "Unrelated content changed.");
    });

    await RunAsync("a category conflict blocks all new records", async () =>
    {
        await using (var database = OpenDatabase())
        {
            database.TechnologyCategories.Add(new TechnologyCategory { Id = catalog.Categories[0].Id, Name = "Existing database content" });
            await database.SaveChangesAsync();
        }
        var before = await SnapshotAsync();
        var result = await ImportAsync();
        Check(result.Inserted == 0 && result.Conflicting == 1 && result.Conflicts[0].RecordType == "category", "Category conflict was not reported.");
        Check(before == await SnapshotAsync(), "Conflict caused partial writes.");
    });

    await RunAsync("technology name and category conflicts never overwrite content", async () =>
    {
        var technology = catalog.Technologies[0];
        await using (var database = OpenDatabase())
        {
            database.TechnologyCategories.Add(new TechnologyCategory { Id = "other-category", Name = "Other existing category" });
            database.Technologies.Add(new Technology { Id = technology.Id, Name = "Existing database name", CategoryId = "other-category" });
            await database.SaveChangesAsync();
        }
        var before = await SnapshotAsync();
        var result = await ImportAsync();
        Check(result.Inserted == 0 && result.Conflicting == 1
            && result.Conflicts[0].Fields.SequenceEqual(new[] { "Name", "CategoryId" }), "Technology conflict fields were not reported.");
        Check(before == await SnapshotAsync(), "Technology conflict overwrote content.");
    });

    await RunAsync("invalid catalogs are rejected before database changes", async () =>
    {
        var cases = new Action<JsonObject>[]
        {
            document => document.Remove("categories"),
            document => document["technologies"] = null,
            document => document["categories"]!.AsArray()[0] = null,
            document => document["technologies"]!.AsArray()[0] = null,
            document => document["categories"]![0]!["id"] = " ",
            document => document["technologies"]![0]!["id"] = " padded ",
            document => document["categories"]![0]!["name"] = new string('x', 101),
            document => document["technologies"]![0]!["name"] = " ",
            document => document["technologies"]![0]!["categoryId"] = "missing-category",
            document => document["categories"]!.AsArray().Add(document["categories"]![0]!.DeepClone()),
            document => document["technologies"]!.AsArray().Add(document["technologies"]![0]!.DeepClone())
        };
        foreach (var mutate in cases)
        {
            var document = JsonNode.Parse(source)!.AsObject();
            mutate(document);
            await File.WriteAllTextAsync(inputPath, document.ToJsonString());
            var rejected = false;
            try { await ImportAsync(); }
            catch (TechnologyImportValidationException exception) { rejected = exception.Errors.Count > 0; }
            Check(rejected, "Invalid catalog was accepted.");
        }
        await File.WriteAllTextAsync(inputPath, "{ invalid JSON");
        var malformedRejected = false;
        try { await ImportAsync(); } catch (JsonException) { malformedRejected = true; }
        Check(malformedRejected, "Malformed JSON was accepted.");
        await using var database = OpenDatabase();
        Check(await database.TechnologyCategories.CountAsync() == 0 && await database.Technologies.CountAsync() == 0, "Invalid source caused database changes.");
    });

    await RunAsync("database failure rolls back inserted categories and technologies", async () =>
    {
        await using (var database = OpenDatabase())
            await database.Database.ExecuteSqlRawAsync("ALTER TABLE \"Technologies\" ADD CONSTRAINT \"ImportRollbackTest\" CHECK (\"Name\" <> 'Blocked for rollback test')");
        try
        {
            var document = JsonNode.Parse(source)!;
            document["technologies"]![0]!["name"] = "Blocked for rollback test";
            await File.WriteAllTextAsync(inputPath, document.ToJsonString());
            var failed = false;
            try { await ImportAsync(); } catch (DbUpdateException) { failed = true; }
            Check(failed, "Expected database constraint failure did not occur.");
            await using var database = OpenDatabase();
            Check(await database.TechnologyCategories.CountAsync() == 0 && await database.Technologies.CountAsync() == 0, "A failed transaction left partial data.");
        }
        finally
        {
            await using var database = OpenDatabase();
            await database.Database.ExecuteSqlRawAsync("ALTER TABLE \"Technologies\" DROP CONSTRAINT \"ImportRollbackTest\"");
        }
    });

    await RunAsync("CLI imports once, skips reruns, and reports conflicts without starting HTTP", async () =>
    {
        var expected = catalog.Categories.Count + catalog.Technologies.Count;
        var first = await RunCliAsync("Development");
        Check(first.ExitCode == 0 && first.Output.Contains($"Total: inserted={expected}, skipped=0, conflicting=0."), "CLI first import failed.");
        var second = await RunCliAsync("Development");
        Check(second.ExitCode == 0 && second.Output.Contains($"Total: inserted=0, skipped={expected}, conflicting=0."), "CLI rerun did not skip records.");
        var before = await SnapshotAsync();
        var document = JsonNode.Parse(source)!;
        document["categories"]![0]!["name"] = "Conflicting incoming name";
        await File.WriteAllTextAsync(inputPath, document.ToJsonString());
        var conflict = await RunCliAsync("Development");
        Check(conflict.ExitCode == 1 && conflict.Output.Contains("conflicting=1") && conflict.Output.Contains("No records were inserted or overwritten"), "CLI did not report conflicts.");
        Check(before == await SnapshotAsync(), "CLI conflict changed content.");
    });

    await RunAsync("CLI rejects Production and invalid source with nonzero exit codes", async () =>
    {
        var production = await RunCliAsync("Production");
        Check(production.ExitCode == 2 && production.Output.Contains("only available in Development"), "Production guard failed.");
        await File.WriteAllTextAsync(inputPath, "{}");
        var invalid = await RunCliAsync("Development");
        Check(invalid.ExitCode == 2 && invalid.Output.Contains("validation failed", StringComparison.OrdinalIgnoreCase), "CLI did not report validation errors.");
        await using var database = OpenDatabase();
        Check(await database.TechnologyCategories.CountAsync() == 0, "Guard or validation failure wrote records.");
    });

    Console.WriteLine($"All {passed} PostgreSQL importer integration scenarios passed.");
}
catch (Exception exception)
{
    Console.Error.WriteLine(exception is TestFailureException ? "FAIL: " + exception.Message : "FAIL: " + exception.GetType().Name);
    for (Exception? cause = exception; cause is not null; cause = cause.InnerException)
        if (cause is PostgresException postgres) Console.Error.WriteLine("SQLSTATE: " + postgres.SqlState);
    Console.Error.WriteLine(exception.StackTrace);
    Environment.ExitCode = 1;
}
finally
{
    Directory.Delete(directory, recursive: true);
}

sealed class TestFailureException(string message) : Exception(message);

sealed class TestEnvironment : IWebHostEnvironment
{
    public string ApplicationName { get; set; } = "Portfolio.Api";
    public string EnvironmentName { get; set; } = "Development";
    public string ContentRootPath { get; set; } = "";
    public IFileProvider ContentRootFileProvider { get; set; } = new NullFileProvider();
    public string WebRootPath { get; set; } = "";
    public IFileProvider WebRootFileProvider { get; set; } = new NullFileProvider();
}
