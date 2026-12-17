import { describeWeather, type CurrentWeather } from "@/lib/weather";

export interface WeatherCardProps {
  city: string;
  weather: CurrentWeather;
}

export default function WeatherCard({ city, weather }: WeatherCardProps) {
  const { emoji, label } = describeWeather(weather.weather_code);
  const temperature = Math.round(weather.temperature_2m);
  const wind = Math.round(weather.wind_speed_10m);

  return (
    <div
      className="flex shrink-0 items-center justify-center gap-1 rounded-full border border-border bg-[#2F3634] px-1.5 py-1.5 text-text min-[360px]:gap-1.5 min-[600px]:min-w-[74px] min-[600px]:gap-2 min-[600px]:px-2.5 lg:min-w-[176px] lg:justify-start lg:gap-3 lg:rounded-2xl lg:px-4 lg:py-2"
      title={`${city}: ${temperature}°C, ${label}, wind ${wind} km/h`}
    >
      <span
        className="hidden text-sm leading-none min-[360px]:inline min-[600px]:text-lg lg:text-2xl"
        aria-hidden="true"
      >
        {emoji}
      </span>
      <div className="flex items-center leading-tight min-[600px]:block">
        <p className="hidden text-[10px] uppercase tracking-wide text-textIcon min-[600px]:block">
          {city}
        </p>
        <p className="whitespace-nowrap text-[11px] min-[360px]:text-xs lg:text-sm">
          {temperature}°C
          <span className="hidden lg:inline"> · {label}</span>
          <span className="hidden xl:inline"> · wind {wind} km/h</span>
        </p>
      </div>
    </div>
  );
}
