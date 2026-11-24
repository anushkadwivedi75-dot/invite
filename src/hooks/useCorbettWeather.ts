import { useState, useEffect } from 'react';
import { WEDDING_DATA } from '@/config/weddingConfig';

export interface WeatherData {
  temperature: number;
  condition: string;
  conditionIcon: string;
  humidity: number;
  windSpeed: number;
  isDaytime: boolean;
  mountainNote: string;
  loading: boolean;
  isLive: boolean;
}

export function useCorbettWeather(): WeatherData {
  const [weather, setWeather] = useState<WeatherData>({
    temperature: 18,
    condition: "Crisp Mountain Breeze",
    conditionIcon: "Sun",
    humidity: 52,
    windSpeed: 8,
    isDaytime: true,
    mountainNote: "Pleasant sunlit afternoons (~18°C) dipping to cozy bonfire evenings (~7°C). Bring warm Kashmiri shawls & jackets!",
    loading: true,
    isLive: false,
  });

  useEffect(() => {
    const fetchWeather = async () => {
      try {
        const { latitude, longitude } = WEDDING_DATA.venue.coordinates;
        const res = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true&hourly=relativehumidity_2m`
        );
        if (!res.ok) throw new Error("Weather API response not ok");
        const data = await res.json();

        const temp = Math.round(data.current_weather.temperature);
        const code = data.current_weather.weathercode;
        const wind = Math.round(data.current_weather.windspeed);
        const isDay = data.current_weather.is_day === 1;

        let condition = "Sunny Mountain Skies";
        let conditionIcon = "Sun";

        if (code === 0) {
          condition = isDay ? "Clear Sunlit Skies" : "Starry Himalayan Night";
          conditionIcon = isDay ? "Sun" : "Moon";
        } else if (code <= 3) {
          condition = "Misty Mountain Clouds";
          conditionIcon = "Cloud";
        } else if (code <= 48) {
          condition = "Corbett Sal Forest Fog";
          conditionIcon = "CloudFog";
        } else if (code <= 67) {
          condition = "Light Mountain Drizzle";
          conditionIcon = "CloudRain";
        } else {
          condition = "Crisp Foothill Breeze";
          conditionIcon = "Wind";
        }

        setWeather({
          temperature: temp,
          condition,
          conditionIcon,
          humidity: data.hourly?.relativehumidity_2m?.[0] || 55,
          windSpeed: wind,
          isDaytime: isDay,
          mountainNote: "Pleasant sunlit afternoons dipping to cozy bonfire nights. Pack warm pashminas & embroidered jackets!",
          loading: false,
          isLive: true,
        });
      } catch {
        // Graceful fallback for offline / blocked environment
        setWeather((prev) => ({
          ...prev,
          loading: false,
          isLive: false,
        }));
      }
    };

    fetchWeather();
  }, []);

  return weather;
}
