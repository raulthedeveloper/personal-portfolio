namespace Portfolio.Api.Entities;

public class TechnologyCategory
{
    public string Id { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;

    public ICollection<Technology> Technologies { get; set; }
        = new List<Technology>();
}