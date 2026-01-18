using Microsoft.AspNetCore.Mvc;
using CachingAPI.Services;

namespace CachingAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
public class WeatherController : ControllerBase
{
    private readonly WeatherService _weatherService;
    private readonly ILogger<WeatherController> _logger;

    public WeatherController(WeatherService weatherService, ILogger<WeatherController> logger)
    {
        _weatherService = weatherService;
        _logger = logger;
    }

    /// <summary>
    /// Lấy dữ liệu thời tiết với caching
    /// GET: api/weather/cached
    /// </summary>
    [HttpGet("cached")]
    public async Task<IActionResult> GetCached()
    {
        _logger.LogInformation("Received request for cached weather data");
        var result = await _weatherService.GetCachedWeatherAsync();
        return Ok(result);
    }

    /// <summary>
    /// Lấy dữ liệu thời tiết không có caching
    /// GET: api/weather/nocache
    /// </summary>
    [HttpGet("nocache")]
    public async Task<IActionResult> GetNoCache()
    {
        _logger.LogInformation("Received request for non-cached weather data");
        var result = await _weatherService.GetNoCacheWeatherAsync();
        return Ok(result);
    }

    /// <summary>
    /// Xóa cache thủ công
    /// DELETE: api/weather/cache
    /// </summary>
    [HttpDelete("cache")]
    public IActionResult ClearCache()
    {
        _logger.LogInformation("Received request to clear cache");
        _weatherService.ClearCache();
        return Ok(new { message = "Cache cleared successfully" });
    }

    /// <summary>
    /// Health check endpoint
    /// GET: api/weather/health
    /// </summary>
    [HttpGet("health")]
    public IActionResult Health()
    {
        return Ok(new { status = "Healthy", timestamp = DateTime.Now });
    }
}