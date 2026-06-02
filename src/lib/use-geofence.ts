import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { checkGeofenceProximity } from "./geofence.functions";

const STORAGE_KEY = "loopin_geofence_enabled";
const MIN_INTERVAL_MS = 60_000; // throttle to once per minute

export function getGeofenceEnabled(): boolean {
  if (typeof window === "undefined") return false;
  return localStorage.getItem(STORAGE_KEY) === "1";
}

export function setGeofenceEnabled(v: boolean) {
  if (typeof window === "undefined") return;
  if (v) localStorage.setItem(STORAGE_KEY, "1");
  else localStorage.removeItem(STORAGE_KEY);
}

export function useGeofenceWatcher() {
  const [active, setActive] = useState(false);
  const check = useServerFn(checkGeofenceProximity);
  const lastSentAt = useRef(0);
  const lastPos = useRef<{ lat: number; lng: number } | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!getGeofenceEnabled()) return;
    if (!("geolocation" in navigator)) return;

    let watchId: number | null = null;
    setActive(true);

    const onPos = (pos: GeolocationPosition) => {
      const lat = pos.coords.latitude;
      const lng = pos.coords.longitude;
      const now = Date.now();
      // Throttle: skip if last call <60s ago and movement < ~30m
      if (lastPos.current) {
        const dx = (lng - lastPos.current.lng) * 111000;
        const dy = (lat - lastPos.current.lat) * 111000;
        const moved = Math.sqrt(dx * dx + dy * dy);
        if (now - lastSentAt.current < MIN_INTERVAL_MS && moved < 30) return;
      }
      lastPos.current = { lat, lng };
      lastSentAt.current = now;
      check({ data: { latitude: lat, longitude: lng } }).catch(() => {});
    };

    watchId = navigator.geolocation.watchPosition(onPos, () => {}, {
      enableHighAccuracy: true,
      maximumAge: 30_000,
      timeout: 20_000,
    });

    return () => {
      if (watchId !== null) navigator.geolocation.clearWatch(watchId);
      setActive(false);
    };
  }, [check]);

  return { active };
}