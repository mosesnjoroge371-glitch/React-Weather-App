export default function WeekForecast({ forecast }) {
  if (!forecast) return null;

  // pick one item per day (around midday)
  const daily = forecast.list.filter((item) =>
    item.dt_txt.includes("12:00:00"),
  );

  return (
    <>
      {daily.slice(0, 7).map((day, i) => {
        const date = new Date(day.dt_txt);
        const dayName = date.toLocaleDateString(undefined, {
          weekday: "short",
        });
        const icon = `https://openweathermap.org/img/wn/${day.weather[0].icon}.png`;
        const min = Math.round(day.main.temp_min);
        const max = Math.round(day.main.temp_max);
        return (
          <div key={i} className="day-card">
            <p className="font-medium">{dayName}</p>
            <img src={icon} alt={day.weather[0].description} />
            <p className="temp-small">
              {max}° / {min}°
            </p>
          </div>
        );
      })}
    </>
  );
}
