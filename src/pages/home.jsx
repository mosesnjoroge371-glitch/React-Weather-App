import { useEffect, useState } from "react";
import SearchBar from "../components/searchbar";
import ThemeToggle from "../components/themetoggle";
import WeekForecast from "../components/weekforecast";
import HighlightCard from "../components/highlightcard";
import {
  fetchWeatherByCity,
  fetchForecastByCity,
  fetchWeatherByCoords,
  fetchOneCall,
} from "../utils/api";

export default function Home() {
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState(null);
  const [extra, setExtra] = useState(null);
  const [unit, setUnit] = useState("C");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [recent, setRecent] = useState(
    JSON.parse(localStorage.getItem("recentCities")) || [],
  );

  const loadAdditional = async (lat, lon) => {
    try {
      const data = await fetchOneCall(lat, lon);
      setExtra(data);
    } catch (e) {
      console.warn("extra data failed", e);
    }
  };

  const searchCity = async (city) => {
    try {
      setLoading(true);
      setError("");

      const weatherData = await fetchWeatherByCity(city);
      const forecastData = await fetchForecastByCity(city);

      setWeather(weatherData);
      setForecast(forecastData);
      loadAdditional(weatherData.coord.lat, weatherData.coord.lon);

      const updated = [city, ...recent.filter((c) => c !== city)].slice(0, 5);
      setRecent(updated);
      localStorage.setItem("recentCities", JSON.stringify(updated));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  console.log("Current City Name:", weather?.name);

  useEffect(() => {
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const data = await fetchWeatherByCoords(
          pos.coords.latitude,
          pos.coords.longitude,
        );
        setWeather(data);
        loadAdditional(pos.coords.latitude, pos.coords.longitude);
      },
      () => {
        console.log("Location permission granted");
      },
    );
  }, []);

  const localTime = weather
    ? new Date((weather.dt + weather.timezone) * 1000)
    : null;

  const formatTime = (date) =>
    date.toLocaleString(undefined, {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  const wind = weather ? weather.wind.speed.toFixed(1) : null;
  const humidity = weather ? weather.main.humidity : null;
  const visibility = weather ? (weather.visibility / 1000).toFixed(1) : null;
  const sunrise = weather
    ? new Date(weather.sys.sunrise * 1000).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      })
    : null;
  const sunset = weather
    ? new Date(weather.sys.sunset * 1000).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      })
    : null;
  const uvi = extra?.current?.uvi;
  const airQuality = Math.floor(Math.random() * 200);

  return (
    <div className="app">
      <div className="sidebar">
        <SearchBar onSearch={searchCity} />

        {recent.length > 0 && (
          <div className="recent-searches">
            <span className="recent-title">Recent:</span>
            {recent.map((c, i) => (
              <button
                key={i}
                onClick={() => searchCity(c)}
                className="recent-item"
              >
                {c}
              </button>
            ))}
          </div>
        )}

        {weather && (
          <>
            <div>
              {/* City name */}
              <div>
                <h1 className="city-name">{weather?.name}</h1>
              </div>
              <div className="temp">
                {unit === "C"
                  ? Math.round(weather.main.temp)
                  : Math.round((weather.main.temp * 9) / 5 + 32)}
                °{unit}
              </div>
              <div className="daytime">{formatTime(localTime)}</div>
              <div className="condition">{weather.weather[0].description}</div>
            </div>
            <div
              className="location-card"
              style={{
                backgroundImage: `url('https://source.unsplash.com/featured/300x90/?${weather.name}')`,
              }}
            >
              {weather.name}, {weather.sys.country}
            </div>
          </>
        )}
      </div>

      <div className="content">
        <div className="topbar">
          <div className="tabs">
            <span>Today</span>
            <span className="active">Week</span>
          </div>
          <div className="controls">
            <button
              onClick={() => setUnit(unit === "C" ? "F" : "C")}
              style={{ marginRight: "1rem" }}
            >
              °{unit}
            </button>
            <ThemeToggle />
            <img
              src="https://via.placeholder.com/40"
              alt="profile"
              className="avatar"
            />
          </div>
        </div>

        {forecast && (
          <div className="week">
            <WeekForecast forecast={forecast} />
          </div>
        )}

        {weather && (
          <>
            <div className="section-title">Today's Highlights</div>
            <div className="highlights">
              <HighlightCard title="UV Index" value={uvi ?? "--"} />
              <HighlightCard title="Wind Status" value={wind} unit="km/h" />
              <HighlightCard
                title="Sunrise & Sunset"
                value={`${sunrise} / ${sunset}`}
              />
              <HighlightCard title="Humidity" value={humidity} unit="%" />
              <HighlightCard title="Visibility" value={visibility} unit="km" />
              <HighlightCard title="Air Quality" value={airQuality} />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
