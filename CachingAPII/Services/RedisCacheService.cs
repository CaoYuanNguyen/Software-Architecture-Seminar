using StackExchange.Redis;
using System.Text.Json;

namespace CachingAPII.Services
{
    public class RedisCacheService
    {
        private readonly IDatabase _db;

        public RedisCacheService(IConnectionMultiplexer redis)
        {
            _db = redis.GetDatabase();
        }

        public async Task<T?> GetAsync<T>(string key)
        {
            var data = await _db.StringGetAsync(key);

            if (data.IsNullOrEmpty)
            {
                Console.WriteLine("GET FROM DATABASE");
                return default;
            }

            Console.WriteLine("GET FROM REDIS");
            return JsonSerializer.Deserialize<T>(data!);
        }

        public async Task SetAsync<T>(string key, T value)
        {
            var json = JsonSerializer.Serialize(value);
            await _db.StringSetAsync(key, json, TimeSpan.FromMinutes(5));
        }
    }
}
