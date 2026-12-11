import { describeWeather, type CurrentWeather } from "@/lib/weather";

export interface WeatherCardProps {
  city: string;
  weather: CurrentWeather;
}

export default function WeatherCard({ city, weather }: WeatherCardProps) {
  const { emoji, label } = describeWeather(weather.weather_code);

  return (
    <div className="mx-auto mb-6 mt-4 flex w-fit items-center gap-4 rounded-2xl border border-border bg-[#272D2B] px-6 py-3 text-text">
      <span className="text-3xl" aria-hidden="true">
        {emoji}
      </span>
      <div>
        <p className="text-xs uppercase tracking-wide text-textIcon">
          {city} · weather now
        </p>
        <p className="text-lg">
          {Math.round(weather.temperature_2m)}°C · {label} · wind{" "}
          {Math.round(weather.wind_speed_10m)} km/h
        </p>
      </div>
    </div>
  );
}
