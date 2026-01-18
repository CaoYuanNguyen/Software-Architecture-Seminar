using CachingAPI.Services;
using StackExchange.Redis;


var builder = WebApplication.CreateBuilder(args);
var redisConnectionString = builder.Configuration["Redis:ConnectionString"]
    ?? "localhost:6379";

builder.Services.AddSingleton<IConnectionMultiplexer>(
    ConnectionMultiplexer.Connect(redisConnectionString)
);

// Add services to the container
builder.Services.AddControllers();
builder.Services.AddScoped<CachingAPII.Services.RedisCacheService>();
builder.Services.AddMemoryCache();
builder.Services.AddScoped<WeatherService>();

// Configure CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll",
        policy => policy
            .AllowAnyOrigin()
            .AllowAnyMethod()
            .AllowAnyHeader());
});

var app = builder.Build();

app.UseCors("AllowAll");
app.UseAuthorization();
app.MapControllers();

app.Run();