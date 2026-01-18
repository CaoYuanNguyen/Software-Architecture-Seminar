namespace CachingAPI.Models;

public class WeatherResponse
{
    public IEnumerable<WeatherData> Data { get; set; } = new List<WeatherData>();
    public long DurationMs { get; set; }
    public bool FromCache { get; set; }
}