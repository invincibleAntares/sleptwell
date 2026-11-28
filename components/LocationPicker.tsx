"use client";

import React, { useEffect, useRef, useState } from "react";

interface LeafletMap {
  setView: (coords: [number, number], zoom: number) => void;
  on: (event: string, cb: (e: { latlng: { lat: number; lng: number } }) => void) => void;
  remove: () => void;
}

interface LeafletMarker {
  setLatLng: (coords: [number, number]) => void;
  on: (event: string, cb: () => void) => void;
  getLatLng: () => { lat: number; lng: number };
}

interface LeafletGlobal {
  map: (el: HTMLElement, opts?: Record<string, unknown>) => LeafletMap;
  tileLayer: (url: string, opts?: Record<string, unknown>) => { addTo: (m: LeafletMap) => void };
  marker: (coords: [number, number], opts?: Record<string, unknown>) => LeafletMarker & {
    addTo: (m: LeafletMap) => LeafletMarker;
  };
  icon: (opts: Record<string, unknown>) => unknown;
}

declare global {
  interface Window {
    L?: LeafletGlobal;
  }
}

function loadLeaflet(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === "undefined") return resolve(false);
    if (window.L) return resolve(true);

    if (!document.getElementById("leaflet-css")) {
      const link = document.createElement("link");
      link.id = "leaflet-css";
      link.rel = "stylesheet";
      link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
      document.head.appendChild(link);
    }

    const existing = document.getElementById("leaflet-js") as HTMLScriptElement | null;
    if (existing) {
      existing.addEventListener("load", () => resolve(Boolean(window.L)));
      existing.addEventListener("error", () => resolve(false));
      return;
    }

    const script = document.createElement("script");
    script.id = "leaflet-js";
    script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
    script.onload = () => resolve(Boolean(window.L));
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export interface DetectedAddressFields {
  addressLine?: string;
  city?: string;
  state?: string;
  pincode?: string;
}

interface LocationPickerProps {
  lat: number | null;
  lng: number | null;
  onChange: (coords: { lat: number; lng: number }, address?: DetectedAddressFields) => void;
}

const INDIA_CENTER: [number, number] = [20.5937, 78.9629];

export function LocationPicker({ lat, lng, onChange }: LocationPickerProps) {
  const [open, setOpen] = useState(false);
  const [locating, setLocating] = useState(false);
  const [mapError, setMapError] = useState("");
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const markerRef = useRef<LeafletMarker | null>(null);

  const reverseGeocode = async (
    targetLat: number,
    targetLng: number
  ): Promise<DetectedAddressFields | undefined> => {
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(
          targetLat
        )}&lon=${encodeURIComponent(targetLng)}`,
        { headers: { Accept: "application/json" } }
      );
      if (!res.ok) return undefined;
      const data = (await res.json()) as {
        address?: {
          road?: string;
          suburb?: string;
          neighbourhood?: string;
          city?: string;
          town?: string;
          village?: string;
          state_district?: string;
          state?: string;
          postcode?: string;
        };
      };
      const a = data.address;
      if (!a) return undefined;
      const streetParts = [a.road, a.neighbourhood, a.suburb].filter(Boolean);
      return {
        addressLine: streetParts.join(", ") || undefined,
        city: a.city || a.town || a.village || a.state_district || undefined,
        state: a.state || undefined,
        pincode: a.postcode?.replace(/\D/g, "").slice(0, 6) || undefined,
      };
    } catch {
      return undefined;
    }
  };

  useEffect(() => {
    if (!open || !mapContainerRef.current) return;
    let cancelled = false;

    loadLeaflet().then((loaded) => {
      if (cancelled || !loaded || !window.L || !mapContainerRef.current) {
        if (!loaded) setMapError("Map couldn't load. You can still use Detect Location or enter your address.");
        return;
      }

      if (mapRef.current) return;

      const startCoords: [number, number] =
        lat !== null && lng !== null ? [lat, lng] : INDIA_CENTER;
      const startZoom = lat !== null && lng !== null ? 15 : 5;

      const L = window.L;
      const map = L.map(mapContainerRef.current, { zoomControl: true });
      map.setView(startCoords, startZoom);

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap",
        maxZoom: 19,
      }).addTo(map);

      const pinIcon = L.icon({
        iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
        iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
        shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
        iconSize: [25, 41],
        iconAnchor: [12, 41],
      });

      const marker = L.marker(startCoords, { draggable: true, icon: pinIcon }).addTo(map);

      marker.on("dragend", async () => {
        const pos = marker.getLatLng();
        const detected = await reverseGeocode(pos.lat, pos.lng);
        onChange({ lat: Number(pos.lat.toFixed(6)), lng: Number(pos.lng.toFixed(6)) }, detected);
      });

      map.on("click", async (e) => {
        const { lat: clickLat, lng: clickLng } = e.latlng;
        marker.setLatLng([clickLat, clickLng]);
        const detected = await reverseGeocode(clickLat, clickLng);
        onChange({ lat: Number(clickLat.toFixed(6)), lng: Number(clickLng.toFixed(6)) }, detected);
      });

      mapRef.current = map;
      markerRef.current = marker;
    });

    return () => {
      cancelled = true;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        markerRef.current = null;
      }
    };
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (mapRef.current && markerRef.current && lat !== null && lng !== null) {
      mapRef.current.setView([lat, lng], 15);
      markerRef.current.setLatLng([lat, lng]);
    }
  }, [lat, lng]);

  const handleDetectLocation = () => {
    setMapError("");
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setMapError("Location detection is not supported in this browser.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const nextLat = Number(pos.coords.latitude.toFixed(6));
        const nextLng = Number(pos.coords.longitude.toFixed(6));
        setOpen(true);
        const detected = await reverseGeocode(nextLat, nextLng);
        onChange({ lat: nextLat, lng: nextLng }, detected);
        setLocating(false);
      },
      () => {
        setMapError("Could not access your location. Please allow location permission or drop a pin on the map.");
        setOpen(true);
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  return (
    <div className="pt-2 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleDetectLocation}
            disabled={locating}
            className="min-h-[36px] px-4 rounded-full border border-espresso/70 bg-cream text-xs font-medium text-espresso hover:bg-beige transition-colors cursor-pointer disabled:opacity-60"
          >
            {locating ? "Detecting location..." : "Use My Current Location"}
          </button>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="min-h-[36px] px-4 rounded-full border border-sand bg-white-warm text-xs font-medium text-brown hover:text-espresso hover:border-caramel transition-colors cursor-pointer"
          >
            {open ? "Hide Map Pin" : "Pin on Map"}
          </button>
        </div>

        {lat !== null && lng !== null && (
          <span className="text-[11px] text-moss font-medium">
            Pinned: {lat.toFixed(4)}, {lng.toFixed(4)}
          </span>
        )}
      </div>

      {mapError && <p className="text-xs text-clay">{mapError}</p>}

      {open && (
        <div className="rounded-xl overflow-hidden border border-sand bg-beige/40">
          <div ref={mapContainerRef} className="w-full h-56 z-0" />
          <p className="px-3 py-1.5 text-[11px] text-brown bg-cream border-t border-sand">
            Click anywhere on the map or drag the pin to mark your exact delivery spot.
          </p>
        </div>
      )}
    </div>
  );
}

