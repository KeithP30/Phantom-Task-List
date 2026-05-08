// src/hooks/useWeather.js
// Hook untuk fetch cuaca realtime dengan GPS + fallback kota

import { useState, useEffect, useCallback } from 'react';
import * as Location from 'expo-location';
import { getWeatherByCoords, getWeatherByCity } from '../services/weatherService';

export const useWeather = (fallbackCity = 'Bandung') => {
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [locationName, setLocationName] = useState(fallbackCity);

  const fetchWeather = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      // Minta izin lokasi
      const { status } = await Location.requestForegroundPermissionsAsync();

      if (status === 'granted') {
        // Gunakan GPS untuk lokasi akurat
        const location = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });

        const result = await getWeatherByCoords(
          location.coords.latitude,
          location.coords.longitude
        );

        if (result.success) {
          setWeather(result);
          setLocationName(`${result.city}, ${result.country}`);
        } else {
          throw new Error(result.error);
        }
      } else {
        // Fallback: gunakan nama kota
        const result = await getWeatherByCity(fallbackCity);
        if (result.success) {
          setWeather(result);
          setLocationName(`${result.city}, ${result.country}`);
        } else {
          throw new Error(result.error);
        }
      }
    } catch (err) {
      console.error('useWeather error:', err);
      setError(err.message);
      // Set data dummy saat error supaya UI tetap tampil
      setWeather({
        city: fallbackCity,
        temp: '--',
        description: 'Data tidak tersedia',
        iconName: 'clear',
      });
    } finally {
      setLoading(false);
    }
  }, [fallbackCity]);

  useEffect(() => {
    fetchWeather();
    // Refresh cuaca setiap 30 menit
    const interval = setInterval(fetchWeather, 30 * 60 * 1000);
    return () => clearInterval(interval);
  }, [fetchWeather]);

  return { weather, loading, error, locationName, refresh: fetchWeather };
};
