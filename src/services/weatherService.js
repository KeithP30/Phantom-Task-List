// src/services/weatherService.js
// ============================================================
// SETUP: Daftar gratis di https://openweathermap.org/api
// Plan: Free (1000 calls/day) sudah lebih dari cukup!
// Ganti WEATHER_API_KEY di bawah dengan key kamu.
// ============================================================

import axios from 'axios';

const WEATHER_API_KEY = '9272004012d30a2a8737254950501a6c'; // ← Ganti ini
const BASE_URL = 'https://api.openweathermap.org/data/2.5';

// Map kode cuaca OpenWeatherMap ke nama icon Persona 5
// (sesuai dengan icon set "Persona Weather Icons" di gambar)
export const getWeatherIconName = (weatherId) => {
  if (weatherId >= 200 && weatherId < 300) return 'thunderstorm';
  if (weatherId >= 300 && weatherId < 400) return 'drizzle';
  if (weatherId >= 500 && weatherId < 600) {
    if (weatherId === 511) return 'snow';
    return 'rain';
  }
  if (weatherId >= 600 && weatherId < 700) return 'snow';
  if (weatherId >= 700 && weatherId < 800) return 'fog';
  if (weatherId === 800) return 'clear';
  if (weatherId === 801 || weatherId === 802) return 'partly_cloudy';
  if (weatherId >= 803) return 'cloudy';
  return 'clear';
};

// Ambil cuaca berdasarkan koordinat GPS (lebih akurat)
export const getWeatherByCoords = async (lat, lon) => {
  try {
    const response = await axios.get(`${BASE_URL}/weather`, {
      params: {
        lat,
        lon,
        appid: WEATHER_API_KEY,
        units: 'metric', // Celsius
        lang: 'id',      // Deskripsi dalam Bahasa Indonesia
      },
    });

    const data = response.data;
    return {
      success: true,
      city: data.name,
      country: data.sys.country,
      temp: Math.round(data.main.temp),
      feels_like: Math.round(data.main.feels_like),
      humidity: data.main.humidity,
      description: data.weather[0].description,
      weatherId: data.weather[0].id,
      iconName: getWeatherIconName(data.weather[0].id),
      windSpeed: data.wind.speed,
    };
  } catch (error) {
    console.error('Weather API error:', error);
    return { success: false, error: error.message };
  }
};

// Ambil cuaca berdasarkan nama kota (fallback)
export const getWeatherByCity = async (cityName) => {
  try {
    const response = await axios.get(`${BASE_URL}/weather`, {
      params: {
        q: cityName,
        appid: WEATHER_API_KEY,
        units: 'metric',
        lang: 'id',
      },
    });

    const data = response.data;
    return {
      success: true,
      city: data.name,
      country: data.sys.country,
      temp: Math.round(data.main.temp),
      feels_like: Math.round(data.main.feels_like),
      humidity: data.main.humidity,
      description: data.weather[0].description,
      weatherId: data.weather[0].id,
      iconName: getWeatherIconName(data.weather[0].id),
      windSpeed: data.wind.speed,
    };
  } catch (error) {
    console.error('Weather API error:', error);
    return { success: false, error: error.message };
  }
};
