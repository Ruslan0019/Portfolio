"use client";

import { useEffect, useRef, useState } from "react";
import { useGeolocated } from "react-geolocated";
import WeatherCard from "./WeatherCard";
import {
  fetchWeather,
  KYIV,
  type Coords,
  type CurrentWeather,
} from "@/lib/weather";

type WidgetState =
  | { status: "loading" }
  | { status: "ready"; city: string; weather: CurrentWeather }
  | { status: "empty" };

const POSITION_OPTIONS: PositionOptions = {
  enableHighAccuracy: false,
  timeout: 10_000,
  maximumAge: 10 * 60 * 1000,
};

const USER_DECISION_TIMEOUT = 8_000;

// Округляем координаты до ~1 км: для погоды точнее не нужно.
function toCoords(coords: GeolocationCoordinates): Coords {
  return {
    latitude: Math.round(coords.latitude * 100) / 100,
    longitude: Math.round(coords.longitude * 100) / 100,
  };
}

function WeatherSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="mx-auto mb-6 mt-4 flex h-[74px] w-[320px] animate-pulse items-center gap-4 rounded-2xl border border-border bg-[#272D2B] px-6 py-3"
    >
      <div className="h-8 w-8 rounded-full bg-white/10" />
      <div className="flex w-40 flex-col gap-2">
        <div className="h-2.5 w-24 rounded bg-white/10" />
        <div className="h-4 w-36 rounded bg-white/10" />
      </div>
    </div>
  );
}

export default function WeatherWidget() {
  const [state, setState] = useState<WidgetState>({ status: "loading" });
  const hasRequestedPosition = useRef(false);

  const {
    coords,
    isGeolocationAvailable,
    isGeolocationEnabled,
    positionError,
    getPosition,
  } = useGeolocated({
    positionOptions: POSITION_OPTIONS,
    userDecisionTimeout: USER_DECISION_TIMEOUT,
    suppressLocationOnMount: true,
  });

  useEffect(() => {
    if (!isGeolocationAvailable || hasRequestedPosition.current) return;
    hasRequestedPosition.current = true;
    getPosition();
  }, [isGeolocationAvailable, getPosition]);

  // Пока браузер не ответил (успех/отказ/таймаут), ждём и не показываем чужой город.
  const isResolving =
    isGeolocationAvailable && isGeolocationEnabled && !coords && !positionError;

  useEffect(() => {
    if (isResolving) return;

    const controller = new AbortController();
    const hasDeviceLocation =
      Boolean(coords) &&
      isGeolocationAvailable &&
      isGeolocationEnabled &&
      !positionError;

    const location: Coords =
      hasDeviceLocation && coords ? toCoords(coords) : KYIV;
    const city = hasDeviceLocation ? "Your location" : KYIV.city;

    setState({ status: "loading" });

    fetchWeather(location, controller.signal).then((weather) => {
      if (controller.signal.aborted) return;
      setState(
        weather ? { status: "ready", city, weather } : { status: "empty" },
      );
    });

    return () => controller.abort();
  }, [
    isResolving,
    coords,
    isGeolocationAvailable,
    isGeolocationEnabled,
    positionError,
  ]);

  if (state.status === "loading") return <WeatherSkeleton />;
  if (state.status === "empty") return null;

  return <WeatherCard city={state.city} weather={state.weather} />;
}
