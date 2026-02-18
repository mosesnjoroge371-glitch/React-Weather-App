const API_KEY = import.meta.env.VITE_API_KEY;
const BASE_URL = "https://api.openweathermap.org/data/2.5";

const getRecentCities = () => {
  try {
    return JSON.parse(localStorage.getItem("recentCities")) || [];
  } catch (e) {
    return [];
  }
};

const saveRecentCity = (city, max = 5) => {
  if (!city) return getRecentCities();
  try {
    const raw = JSON.parse(localStorage.getItem("recentCities")) || [];
    const filtered = raw.filter((c) => c.toLowerCase() !== city.toLowerCase());
    filtered.unshift(city);
    const limited = filtered.slice(0, max);
    localStorage.setItem("recentCities", JSON.stringify(limited));
    return limited;
  } catch (e) {
    const arr = [city];
    localStorage.setItem("recentCities", JSON.stringify(arr));
    return arr;
  }
};

const getWeatherBackground = (condition) => {
  if (!condition) return "from-blue-400 to-indigo-600";

  const c = condition.toLowerCase();

  if (c.includes("cloud")) return "from-gray-400 to-gray-600";
  if (c.includes("rain") || c.includes("drizzle"))
    return "from-slate-600 to-blue-900";
  if (c.includes("clear")) return "from-yellow-300 to-orange-500";
  if (c.includes("snow")) return "from-blue-100 to-blue-300";
  if (c.includes("thunder")) return "from-gray-800 to-black";

  return "from-blue-400 to-indigo-600";
};

export const fetchWeatherByCity = async (city) => {
  const res = await fetch(
    `${BASE_URL}/weather?q=${encodeURIComponent(city)}&units=metric&appid=${API_KEY}`,
  );

  if (!res.ok) throw new Error("City not found");
  return res.json();
};

export const fetchForecastByCity = async (city) => {
  const res = await fetch(
    `${BASE_URL}/forecast?q=${encodeURIComponent(city)}&units=metric&appid=${API_KEY}`,
  );

  if (!res.ok) throw new Error("Forecast error");
  return res.json();
};

export const fetchWeatherByCoords = async (lat, lon) => {
  const res = await fetch(
    `${BASE_URL}/weather?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`,
  );
  if (!res.ok) throw new Error("Coordinates weather error");
  return res.json();
};

export const fetchOneCall = async (lat, lon) => {
  const res = await fetch(
    `${BASE_URL}/onecall?lat=${lat}&lon=${lon}&exclude=minutely,hourly,alerts&units=metric&appid=${API_KEY}`,
  );
  if (!res.ok) throw new Error("OneCall data error");
  return res.json();
};

export { getWeatherBackground, getRecentCities, saveRecentCity };
