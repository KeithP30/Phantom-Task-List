// src/components/WeatherIcon.js
// Icon cuaca bergaya Persona 5 — menggunakan SVG-like shapes via React Native
// Terinspirasi dari "Persona Weather Icons" di gambar yang kamu upload

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS } from '../utils/theme';

// Map iconName ke MaterialCommunityIcons
const ICON_MAP = {
  clear: { icon: 'weather-sunny', label: 'Cerah' },
  partly_cloudy: { icon: 'weather-partly-cloudy', label: 'Berawan sebagian' },
  cloudy: { icon: 'weather-cloudy', label: 'Mendung' },
  rain: { icon: 'weather-rainy', label: 'Hujan' },
  drizzle: { icon: 'weather-drizzle', label: 'Gerimis' },
  thunderstorm: { icon: 'weather-lightning-rainy', label: 'Badai petir' },
  snow: { icon: 'weather-snowy', label: 'Salju' },
  fog: { icon: 'weather-fog', label: 'Berkabut' },
};

const WeatherIcon = ({ iconName = 'clear', size = 48, color = COLORS.white, showLabel = false }) => {
  const iconData = ICON_MAP[iconName] || ICON_MAP.clear;

  return (
    <View style={styles.container}>
      {/* Shadow layer untuk efek P5 */}
      <MaterialCommunityIcons
        name={iconData.icon}
        size={size}
        color={COLORS.red}
        style={[styles.shadowIcon, { width: size, height: size }]}
      />
      {/* Icon utama */}
      <MaterialCommunityIcons
        name={iconData.icon}
        size={size}
        color={color}
        style={styles.mainIcon}
      />
      {showLabel && (
        <Text style={[styles.label, { fontSize: size * 0.25 }]}>{iconData.label}</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    position: 'relative',
  },
  shadowIcon: {
    position: 'absolute',
    top: 3,
    left: 3,
    opacity: 0.7,
  },
  mainIcon: {
    // Main icon sits on top
  },
  label: {
    color: COLORS.textSecondary,
    fontWeight: '700',
    letterSpacing: 1,
    marginTop: 4,
    textTransform: 'uppercase',
  },
});

export default WeatherIcon;
