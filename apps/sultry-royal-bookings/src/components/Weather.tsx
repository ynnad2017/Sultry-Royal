import { useEffect, useState } from 'react';

type W = { temp: number; code: number; city: string; at: number };
const KEY = 'sr-weather-city';
const icon = (c: number) => (c === 0 ? '☀️' : c <= 2 ? '🌤️' : c === 3 ? '☁️' : c <= 48 ? '🌫️' : c <= 67 ? '🌧️' : c <= 77 ? '❄️' : c <= 82 ? '🌦️' : '⛈️');

async function getWeather(lat: number, lon: number) {
  const j = await (await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(2)}&longitude=${lon.toFixed(2)}&current_weather=true`)).json();
  const c = j?.current_weather;
  if (!c || typeof c.temperature !== 'number') throw new Error('no weather');
  return { temp: Math.round(c.temperature), code: Number(c.weathercode) || 0 };
}

// City only (e.g. "Paris", "Rome"), never the district/area.
async function getCity(lat: number, lon: number) {
  const j = await (await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`)).json();
  const admin = (j?.localityInfo?.administrative ?? []) as { name: string; adminLevel?: number }[];
  const cityLevel = admin.find((a) => a.adminLevel === 8)?.name;
  return (j?.city || cityLevel || j?.locality || '').replace(/^City of /, '').replace(/^Ville de /, '');
}

export default function Weather() {
  const [w, setW] = useState<W | null>(() => { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { return null; } });

  useEffect(() => {
    const save = (v: W) => { setW(v); localStorage.setItem(KEY, JSON.stringify(v)); };
    const brussels = () => getWeather(50.85, 4.35).then((x) => save({ ...x, city: 'Brussels', at: Date.now() })).catch(() => {});
    if (!navigator.geolocation) { brussels(); return; }
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        try {
          const [x, city] = await Promise.all([getWeather(coords.latitude, coords.longitude), getCity(coords.latitude, coords.longitude).catch(() => '')]);
          save({ ...x, city: city || w?.city || '', at: Date.now() });
        } catch { if (!w) brussels(); }
      },
      () => { if (!w) brussels(); },
      { timeout: 10000, maximumAge: 15 * 60 * 1000, enableHighAccuracy: false },
    );
  }, []);

  if (!w) return null;
  return <p className="text-[11px] font-bold text-white whitespace-nowrap leading-tight">{icon(w.code)} {w.city} {w.temp}°</p>;
}
