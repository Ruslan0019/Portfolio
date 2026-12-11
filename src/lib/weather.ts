export interface Coords {
  latitude: number;
  longitude: number;
}

export interface CurrentWeather {
  temperature_2m: number;
  weather_code: number;
  wind_speed_10m: number;
}

export interface WeatherDescription {
  emoji: string;
  label: string;
}

export const KYIV = {
  city: "Kyiv",
  latitude: 50.4501,
  longitude: 30.5234,
} as const;

const OPEN_METEO_URL = "https://api.open-meteo.com/v1/forecast";
const CURRENT_FIELDS = "temperature_2m,weather_code,wind_speed_10m";

export function describeWeather(code: number): WeatherDescription {
  if (code === 0) return { emoji: "☀️", label: "Clear" };
  if (code <= 3) return { emoji: "🌤️", label: "Cloudy" };
  if (code <= 48) return { emoji: "🌫️", label: "Fog" };
  if (code <= 67) return { emoji: "🌧️", label: "Rain" };
  if (code <= 77) return { emoji: "❄️", label: "Snow" };
  if (code <= 82) return { emoji: "🌦️", label: "Showers" };
  if (code <= 86) return { emoji: "🌨️", label: "Snow showers" };
  return { emoji: "⛈️", label: "Thunderstorm" };
}

export async function fetchWeather(
  { latitude, longitude }: Coords,
  signal?: AbortSignal,
): Promise<CurrentWeather | null> {
  try {
    const params = new URLSearchParams({
      latitude: String(latitude),
      longitude: String(longitude),
      current: CURRENT_FIELDS,
      timezone: "auto",
    });

    const res = await fetch(`${OPEN_METEO_URL}?${params}`, {
      signal,
      cache: "no-store",
    });

    if (!res.ok) return null;

    const data = (await res.json()) as { current?: CurrentWeather };
    return data.current ?? null;
  } catch {
    return null;
  }
}
