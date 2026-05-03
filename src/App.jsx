import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Search, MapPin, Wind, Droplets, Clock } from 'lucide-react';
import './App.css';

const API_KEY = 'b9fc18d886dc646800301704e4130410'; // Your verified API Key

function App() {
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [city, setCity] = useState('Tenkasi');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [dateTime, setDateTime] = useState(new Date());
  const inputRef = useRef(null);

  // Live 24-Hour Clock Logic
  useEffect(() => {
    const timer = setInterval(() => setDateTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const fetchWeather = async (searchCity) => {
    setLoading(true);
    setError('');
    try {
      const currentRes = await axios.get(
        `https://api.openweathermap.org/data/2.5/weather?q=${searchCity}&units=metric&appid=${API_KEY}`
      );
      setWeather(currentRes.data);

      const forecastRes = await axios.get(
        `https://api.openweathermap.org/data/2.5/forecast?q=${searchCity}&units=metric&appid=${API_KEY}`
      );
      const dailyData = forecastRes.data.list.filter((_, index) => index % 8 === 0).slice(0, 5);
      setForecast(dailyData);
    } catch (err) {
      setError('City not found. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWeather(city);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (inputRef.current.value) fetchWeather(inputRef.current.value);
  };

  const formatTime = () => dateTime.toLocaleTimeString('en-GB', { hour12: false });
  const formatDate = () => dateTime.toLocaleDateString('en-US', { 
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' 
  });

  return (
    <div className="weather-container">
      <div className="search-box">
        <form onSubmit={handleSearch}>
          <input ref={inputRef} type="text" placeholder="Enter city name..." />
          <button type="submit"><Search size={20} /></button>
        </form>
      </div>

      {loading && <div className="loader">Updating...</div>}
      {error && <div className="error-box">{error}</div>}

      {weather && !loading && (
        <div className="weather-display">
          <div className="clock-section">
            <h2 className="live-time"><Clock size={28} style={{marginRight: '12px'}} /> {formatTime()}</h2>
            <p className="live-date">{formatDate()}</p>
          </div>

          <div className="main-card">
  <h2 className="location">{weather.name}, {weather.sys.country}</h2>
  <h1 className="temp">{Math.round(weather.main.temp)}°C</h1>
  <p className="description">{weather.weather[0].description}</p>
  
  <div className="extra-info">
    <div className="info-item">
      <span>Humidity: {weather.main.humidity}%</span>
    </div>
    <div className="info-item">
      <span>Wind: {weather.wind.speed} m/s</span>
    </div>
  </div>
</div>

          <h3 className="forecast-title">5-Day Forecast</h3>
          <div className="forecast-container">
            {forecast.map((day, i) => (
              <div key={i} className="forecast-card">
                <p className="f-day">{new Date(day.dt_txt).toLocaleDateString('en-US', { weekday: 'short' })}</p>
                <img src={`https://openweathermap.org/img/wn/${day.weather[0].icon}.png`} alt="weather" />
                <p className="f-temp">{Math.round(day.main.temp)}°C</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default App;