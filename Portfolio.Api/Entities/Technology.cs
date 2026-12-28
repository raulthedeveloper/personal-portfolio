namespace Portfolio.Api.Entities;

public class Technology
{
    public string Id { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;

    public string CategoryId { get; set; } = string.Empty;

    public TechnologyCategory Category { get; set; } = null!;
}