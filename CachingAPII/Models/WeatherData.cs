namespace CachingAPI.Models;

public class WeatherData
{
    public string Date { get; set; } = string.Empty;
    public int TemperatureC { get; set; }
    public int TemperatureF => 32 + (int)(TemperatureC / 0.5556);
}