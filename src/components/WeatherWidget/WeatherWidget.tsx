"use client";

import { useEffect, useState } from "react";
import WeatherCard from "./WeatherCard";
import { fetchWeather, KYIV, type CurrentWeather } from "@/lib/weather";

type WidgetState =
  | { status: "loading" }
  | { status: "ready"; weather: CurrentWeather }
  | { status: "empty" };

function WeatherSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex animate-pulse items-center justify-center gap-1 rounded-full border border-line bg-surfaceRaised px-1.5 py-1.5 min-[360px]:gap-1.5 min-[600px]:min-w-[74px] min-[600px]:gap-2 min-[600px]:px-2.5 lg:min-w-[176px] lg:justify-start lg:gap-3 lg:rounded-2xl lg:px-4 lg:py-2"
    >
      <div className="hidden h-4 w-4 rounded-full bg-white/10 min-[360px]:block min-[600px]:h-5 min-[600px]:w-5 lg:h-7 lg:w-7" />
      <div className="flex flex-col gap-1">
        <div className="hidden h-2 w-10 rounded bg-white/10 min-[600px]:block" />
        <div className="h-3 w-7 rounded bg-white/10 min-[600px]:w-12 lg:w-24" />
      </div>
    </div>
  );
}

export default function WeatherWidget() {
  const [state, setState] = useState<WidgetState>({ status: "loading" });

  useEffect(() => {
    const controller = new AbortController();

    fetchWeather(KYIV, controller.signal).then((weather) => {
      if (controller.signal.aborted) return;
      setState(weather ? { status: "ready", weather } : { status: "empty" });
    });

    return () => controller.abort();
  }, []);

  if (state.status === "loading") return <WeatherSkeleton />;
  if (state.status === "empty") return null;

  return <WeatherCard city={KYIV.city} weather={state.weather} />;
}
