using CachingAPI.Models;
using StackExchange.Redis;
using System.Text.Json;

namespace CachingAPI.Services;

public class WeatherService
{
    private readonly IDatabase _redisDb;
    private readonly ILogger<WeatherService> _logger;
    private const string CacheKey = "WeatherData";

    public WeatherService(IConnectionMultiplexer redis, ILogger<WeatherService> logger)
    {
        _redisDb = redis.GetDatabase();
        _logger = logger;
    }

    public async Task<WeatherResponse> GetCachedWeatherAsync()
    {
        var sw = System.Diagnostics.Stopwatch.StartNew();

        var cachedData = await _redisDb.StringGetAsync(CacheKey);

        if (!cachedData.IsNullOrEmpty)
        {
            _logger.LogInformation(" REDIS CACHE HIT");
            sw.Stop();

            return new WeatherResponse
            {
                Data = JsonSerializer.Deserialize<List<WeatherData>>(cachedData!)!,
                DurationMs = sw.ElapsedMilliseconds,
                FromCache = true
            };
        }

        _logger.LogInformation("REDIS CACHE MISS - Fetching data from source");

        await Task.Delay(1000); // giả lập DB chậm
        var data = GenerateWeather();

        await _redisDb.StringSetAsync(
            CacheKey,
            JsonSerializer.Serialize(data),
            TimeSpan.FromSeconds(60)
        );

        sw.Stop();

        return new WeatherResponse
        {
            Data = data,
            DurationMs = sw.ElapsedMilliseconds,
            FromCache = false
        };
    }

    public async Task<WeatherResponse> GetNoCacheWeatherAsync()
    {
        var sw = System.Diagnostics.Stopwatch.StartNew();

        _logger.LogInformation("NO CACHE - Fetching data from source");

        await Task.Delay(1000);
        var data = GenerateWeather();

        sw.Stop();

        return new WeatherResponse
        {
            Data = data,
            DurationMs = sw.ElapsedMilliseconds,
            FromCache = false
        };
    }

    public void ClearCache()
    {
        _redisDb.KeyDelete(CacheKey);
        _logger.LogInformation(" REDIS CACHE CLEARED");
    }

    private List<WeatherData> GenerateWeather()
    {
        return Enumerable.Range(1, 5).Select(i =>
            new WeatherData
            {
                Date = DateTime.Now.AddDays(i).ToShortDateString(),
                TemperatureC = Random.Shared.Next(20, 35)
            }).ToList();
    }
}
