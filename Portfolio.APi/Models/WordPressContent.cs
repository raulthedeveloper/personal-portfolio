using System.Text.Json.Serialization;

namespace Portfolio.APi.Models;

// Names intentionally match the WordPress responses used by the frontend.
public sealed record RenderedText(string Rendered);

public sealed record ImageSizes(string Thumbnail, string Medium, string Large);

public sealed record WordPressImage(string Url, ImageSizes Sizes);

public sealed record WordPressPost<TFields>(
    int Id,
    string Slug,
    RenderedText Title,
    RenderedText Content,
    RenderedText Excerpt,
    [property: JsonPropertyName("ACF")] TFields Acf);

public sealed record ProfileFields(
    [property: JsonPropertyName("about_me_image")] WordPressImage AboutMeImage,
    [property: JsonPropertyName("about_me_title")] string AboutMeTitle,
    [property: JsonPropertyName("about_me")] string AboutMe,
    [property: JsonPropertyName("hire_me")] string HireMe,
    string Hobbies,
    string Aspirations);

public sealed record SkillFields(WordPressImage Logo);

public sealed record TestimonialFields(
    [property: JsonPropertyName("head_shot")] WordPressImage HeadShot);

public sealed record ProjectFields(
    string Title,
    string Headline,
    string Description,
    [property: JsonPropertyName("site_url")] string SiteUrl,
    [property: JsonPropertyName("project_gif")] WordPressImage ProjectGif,
    [property: JsonPropertyName("screen_shot_1")] WordPressImage ScreenShot1,
    string Technologies,
    string Features,
    string Github,
    string Testimonial,
    [property: JsonPropertyName("testimonial_headshot")] WordPressImage TestimonialHeadshot,
    [property: JsonPropertyName("testimonial_title")] string TestimonialTitle);

public sealed record GalleryImage(string Name, string Title, string Src, string Alt, string Link);

public sealed record GalleryData(IReadOnlyList<GalleryImage> Gallery);

public sealed record GalleryPost(
    int Id,
    string Slug,
    RenderedText Title,
    [property: JsonPropertyName("gallery_data")] GalleryData GalleryData);

public sealed record PortfolioContent
{
    public IReadOnlyList<WordPressPost<ProfileFields>> Profiles { get; init; } = [];
    public IReadOnlyList<WordPressPost<SkillFields>> Skills { get; init; } = [];
    public IReadOnlyList<WordPressPost<TestimonialFields>> Testimonials { get; init; } = [];
    public IReadOnlyList<WordPressPost<ProjectFields>> Projects { get; init; } = [];
    public IReadOnlyList<GalleryPost> Galleries { get; init; } = [];
}
