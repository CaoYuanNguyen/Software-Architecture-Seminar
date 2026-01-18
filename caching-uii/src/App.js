import React, { useState } from 'react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const API_BASE_URL = 'http://localhost:5155/api/weather';

function App() {
  const [cachedData, setCachedData] = useState(null);
  const [noCacheData, setNoCacheData] = useState(null);
  const [loading, setLoading] = useState({ cached: false, noCache: false });
  const [cachedHistory, setCachedHistory] = useState([]);
  const [noCacheHistory, setNoCacheHistory] = useState([]);

  const fetchCachedData = async () => {
    setLoading(prev => ({ ...prev, cached: true }));
    try {
      const response = await fetch(`${API_BASE_URL}/cached`);
      if (!response.ok) throw new Error('Network response was not ok');
      const data = await response.json();
      setCachedData(data);
      
      // Thêm vào lịch sử
      setCachedHistory(prev => [
        ...prev,
        {
          attempt: prev.length + 1,
          duration: data.durationMs,
          time: new Date().toLocaleTimeString()
        }
      ]);
    } catch (error) {
      console.error('Error fetching cached data:', error);
      alert('Lỗi kết nối API! Đảm bảo API đang chạy ở localhost:5000');
    }
    setLoading(prev => ({ ...prev, cached: false }));
  };

  const fetchNoCacheData = async () => {
    setLoading(prev => ({ ...prev, noCache: true }));
    try {
      const response = await fetch(`${API_BASE_URL}/nocache`);
      if (!response.ok) throw new Error('Network response was not ok');
      const data = await response.json();
      setNoCacheData(data);
      
      // Thêm vào lịch sử
      setNoCacheHistory(prev => [
        ...prev,
        {
          attempt: prev.length + 1,
          duration: data.durationMs,
          time: new Date().toLocaleTimeString()
        }
      ]);
    } catch (error) {
      console.error('Error fetching no-cache data:', error);
      alert('Lỗi kết nối API! Đảm bảo API đang chạy ở localhost:5000');
    }
    setLoading(prev => ({ ...prev, noCache: false }));
  };

  const fetchBoth = async () => {
    await fetchCachedData();
    await fetchNoCacheData();
  };

  const resetData = () => {
    setCachedData(null);
    setNoCacheData(null);
    setCachedHistory([]);
    setNoCacheHistory([]);
  };

  // Chuẩn bị dữ liệu cho biểu đồ so sánh
  const getComparisonData = () => {
    const maxLength = Math.max(cachedHistory.length, noCacheHistory.length);
    const data = [];
    
    for (let i = 0; i < maxLength; i++) {
      data.push({
        attempt: `Lần ${i + 1}`,
        cached: cachedHistory[i]?.duration || null,
        noCache: noCacheHistory[i]?.duration || null
      });
    }
    
    return data;
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      padding: '2rem'
    }}>
      <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '2rem', color: 'white' }}>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem', textShadow: '2px 2px 4px rgba(0,0,0,0.2)' }}>
            ⚡ Caching API Performance Demo
          </h1>
          <p style={{ fontSize: '1.1rem', opacity: 0.9 }}>
            So sánh tốc độ load giữa API có Cache và không có Cache
          </p>
        </div>

        {/* Control Buttons */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
          <button
            onClick={fetchCachedData}
            disabled={loading.cached}
            style={{
              padding: '0.75rem 1.5rem',
              fontSize: '1rem',
              fontWeight: '600',
              border: 'none',
              borderRadius: '8px',
              cursor: loading.cached ? 'not-allowed' : 'pointer',
              backgroundColor: '#10b981',
              color: 'white',
              opacity: loading.cached ? 0.5 : 1,
              boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
              transition: 'all 0.3s ease'
            }}
          >
            {loading.cached ? '⏳ Loading...' : '🚀 Test With Caching'}
          </button>
          
          <button
            onClick={fetchNoCacheData}
            disabled={loading.noCache}
            style={{
              padding: '0.75rem 1.5rem',
              fontSize: '1rem',
              fontWeight: '600',
              border: 'none',
              borderRadius: '8px',
              cursor: loading.noCache ? 'not-allowed' : 'pointer',
              backgroundColor: '#ef4444',
              color: 'white',
              opacity: loading.noCache ? 0.5 : 1,
              boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
              transition: 'all 0.3s ease'
            }}
          >
            {loading.noCache ? '⏳ Loading...' : '🐌 Test No Caching'}
          </button>
          
          <button
            onClick={fetchBoth}
            disabled={loading.cached || loading.noCache}
            style={{
              padding: '0.75rem 1.5rem',
              fontSize: '1rem',
              fontWeight: '600',
              border: 'none',
              borderRadius: '8px',
              cursor: (loading.cached || loading.noCache) ? 'not-allowed' : 'pointer',
              backgroundColor: '#3b82f6',
              color: 'white',
              opacity: (loading.cached || loading.noCache) ? 0.5 : 1,
              boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
              transition: 'all 0.3s ease'
            }}
          >
            📊 Test Both
          </button>
          
          <button
            onClick={resetData}
            style={{
              padding: '0.75rem 1.5rem',
              fontSize: '1rem',
              fontWeight: '600',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              backgroundColor: '#6b7280',
              color: 'white',
              boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
              transition: 'all 0.3s ease'
            }}
          >
            🔄 Reset
          </button>
        </div>

        {/* Charts Section */}
        {(cachedHistory.length > 0 || noCacheHistory.length > 0) && (
          <div style={{
            background: 'white',
            borderRadius: '12px',
            padding: '1.5rem',
            marginBottom: '2rem',
            boxShadow: '0 10px 30px rgba(0,0,0,0.2)'
          }}>
            <h2 style={{ textAlign: 'center', marginBottom: '1rem', color: '#1f2937' }}>
              📈 Biểu đồ so sánh theo thời gian
            </h2>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={getComparisonData()}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="attempt" />
                <YAxis label={{ value: 'Milliseconds (ms)', angle: -90, position: 'insideLeft' }} />
                <Tooltip />
                <Legend />
                <Line 
                  type="monotone" 
                  dataKey="cached" 
                  stroke="#10b981" 
                  name="With Caching" 
                  strokeWidth={2}
                  dot={{ r: 5 }}
                  connectNulls
                />
                <Line 
                  type="monotone" 
                  dataKey="noCache" 
                  stroke="#ef4444" 
                  name="No Caching" 
                  strokeWidth={2}
                  dot={{ r: 5 }}
                  connectNulls
                />
              </LineChart>
            </ResponsiveContainer>
            
            {cachedHistory.length > 0 && noCacheHistory.length > 0 && (
              <div style={{ marginTop: '1rem', textAlign: 'center' }}>
                <p style={{ fontSize: '1.1rem', color: '#374151' }}>
                  ⚡ Cache trung bình nhanh hơn:{' '}
                  <span style={{ color: '#10b981', fontWeight: 'bold', fontSize: '1.3rem' }}>
                    {(
                      noCacheHistory.reduce((sum, h) => sum + h.duration, 0) / noCacheHistory.length /
                      (cachedHistory.reduce((sum, h) => sum + h.duration, 0) / cachedHistory.length)
                    ).toFixed(1)}x
                  </span>
                </p>
              </div>
            )}
          </div>
        )}

        {/* History Tables */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(500px, 1fr))',
          gap: '1.5rem',
          marginBottom: '2rem'
        }}>
          {/* Cached History */}
          <div style={{
            background: 'white',
            borderRadius: '12px',
            padding: '1.5rem',
            boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
            borderTop: '4px solid #10b981'
          }}>
            <h2 style={{ fontSize: '1.5rem', color: '#1f2937', marginBottom: '1rem' }}>
              ✅ With Caching - Lịch sử
            </h2>
            
            {cachedHistory.length > 0 ? (
              <div>
                <div style={{ marginBottom: '1rem' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ backgroundColor: '#f3f4f6' }}>
                        <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '2px solid #e5e7eb' }}>Lần</th>
                        <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '2px solid #e5e7eb' }}>Thời gian</th>
                        <th style={{ padding: '0.75rem', textAlign: 'right', borderBottom: '2px solid #e5e7eb' }}>Tốc độ (ms)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {cachedHistory.map((item, index) => (
                        <tr key={index} style={{ 
                          backgroundColor: index % 2 === 0 ? 'white' : '#f9fafb',
                          borderBottom: '1px solid #e5e7eb'
                        }}>
                          <td style={{ padding: '0.75rem' }}>{item.attempt}</td>
                          <td style={{ padding: '0.75rem', fontSize: '0.875rem', color: '#6b7280' }}>{item.time}</td>
                          <td style={{ 
                            padding: '0.75rem', 
                            textAlign: 'right',
                            fontWeight: 'bold',
                            color: item.duration < 100 ? '#10b981' : '#f97316'
                          }}>
                            {item.duration}ms
                            {item.duration < 100 && ' ⚡'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                
                <div style={{ 
                  padding: '1rem', 
                  backgroundColor: '#d1fae5', 
                  borderRadius: '8px',
                  marginTop: '1rem'
                }}>
                  <p style={{ margin: 0, fontSize: '0.875rem', color: '#065f46' }}>
                    💡 <strong>Trung bình:</strong> {(cachedHistory.reduce((sum, h) => sum + h.duration, 0) / cachedHistory.length).toFixed(0)}ms
                  </p>
                </div>
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '3rem 1rem', color: '#9ca3af' }}>
                <p>Chưa có dữ liệu. Click "Test With Caching" để bắt đầu!</p>
              </div>
            )}
          </div>

          {/* No Cache History */}
          <div style={{
            background: 'white',
            borderRadius: '12px',
            padding: '1.5rem',
            boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
            borderTop: '4px solid #ef4444'
          }}>
            <h2 style={{ fontSize: '1.5rem', color: '#1f2937', marginBottom: '1rem' }}>
              ❌ No Caching - Lịch sử
            </h2>
            
            {noCacheHistory.length > 0 ? (
              <div>
                <div style={{ marginBottom: '1rem' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ backgroundColor: '#f3f4f6' }}>
                        <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '2px solid #e5e7eb' }}>Lần</th>
                        <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '2px solid #e5e7eb' }}>Thời gian</th>
                        <th style={{ padding: '0.75rem', textAlign: 'right', borderBottom: '2px solid #e5e7eb' }}>Tốc độ (ms)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {noCacheHistory.map((item, index) => (
                        <tr key={index} style={{ 
                          backgroundColor: index % 2 === 0 ? 'white' : '#f9fafb',
                          borderBottom: '1px solid #e5e7eb'
                        }}>
                          <td style={{ padding: '0.75rem' }}>{item.attempt}</td>
                          <td style={{ padding: '0.75rem', fontSize: '0.875rem', color: '#6b7280' }}>{item.time}</td>
                          <td style={{ 
                            padding: '0.75rem', 
                            textAlign: 'right',
                            fontWeight: 'bold',
                            color: '#ef4444'
                          }}>
                            {item.duration}ms 🐌
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                
                <div style={{ 
                  padding: '1rem', 
                  backgroundColor: '#fee2e2', 
                  borderRadius: '8px',
                  marginTop: '1rem'
                }}>
                  <p style={{ margin: 0, fontSize: '0.875rem', color: '#991b1b' }}>
                    ⚠️ <strong>Trung bình:</strong> {(noCacheHistory.reduce((sum, h) => sum + h.duration, 0) / noCacheHistory.length).toFixed(0)}ms
                  </p>
                </div>
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '3rem 1rem', color: '#9ca3af' }}>
                <p>Chưa có dữ liệu. Click "Test No Caching" để bắt đầu!</p>
              </div>
            )}
          </div>
        </div>

        {/* Current Data Display */}
        {(cachedData || noCacheData) && (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(500px, 1fr))',
            gap: '1.5rem',
            marginBottom: '2rem'
          }}>
            {/* Current Cached Data */}
            {cachedData && (
              <div style={{
                background: 'white',
                borderRadius: '12px',
                padding: '1.5rem',
                boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
                border: '2px solid #10b981'
              }}>
                <h3 style={{ color: '#1f2937', marginBottom: '1rem' }}>Dữ liệu thời tiết hiện tại (Cached)</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {cachedData.data.map((item, index) => (
                    <div key={index} style={{
                      padding: '0.75rem',
                      backgroundColor: '#f9fafb',
                      borderRadius: '8px',
                      display: 'flex',
                      justifyContent: 'space-between'
                    }}>
                      <span>{item.date}</span>
                      <span style={{ fontWeight: 'bold', color: '#f97316' }}>{item.temperatureC}°C</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Current No Cache Data */}
            {noCacheData && (
              <div style={{
                background: 'white',
                borderRadius: '12px',
                padding: '1.5rem',
                boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
                border: '2px solid #ef4444'
              }}>
                <h3 style={{ color: '#1f2937', marginBottom: '1rem' }}>Dữ liệu thời tiết hiện tại (No Cache)</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {noCacheData.data.map((item, index) => (
                    <div key={index} style={{
                      padding: '0.75rem',
                      backgroundColor: '#f9fafb',
                      borderRadius: '8px',
                      display: 'flex',
                      justifyContent: 'space-between'
                    }}>
                      <span>{item.date}</span>
                      <span style={{ fontWeight: 'bold', color: '#f97316' }}>{item.temperatureC}°C</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Instructions */}
        <div style={{
          background: 'white',
          borderRadius: '12px',
          padding: '1.5rem',
          boxShadow: '0 10px 30px rgba(0,0,0,0.2)'
        }}>
          <h3 style={{ fontSize: '1.3rem', color: '#1f2937', marginBottom: '1rem' }}>
            📝 Hướng dẫn sử dụng:
          </h3>
          <ol style={{ paddingLeft: '1.5rem', color: '#374151', lineHeight: '1.8' }}>
            <li>Đảm bảo API đang chạy ở <code style={{
              backgroundColor: '#f3f4f6',
              padding: '0.25rem 0.5rem',
              borderRadius: '4px',
              fontFamily: 'monospace'
            }}>http://localhost:5000</code></li>
            <li>Click "Test With Caching" <strong>nhiều lần liên tiếp</strong> - lần đầu chậm (~1000ms), các lần sau rất nhanh (~1-5ms) ⚡</li>
            <li>Đợi 10 giây và test lại - cache hết hạn, lại chậm!</li>
            <li>Click "Test No Caching" nhiều lần - luôn chậm (~1000ms) 🐌</li>
            <li>Xem biểu đồ line chart để thấy rõ sự khác biệt!</li>
          </ol>
        </div>
      </div>
    </div>
  );
}

export default App;