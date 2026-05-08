// src/components/P5Header.js
// Header utama bergaya Persona 5
// Menampilkan: tanggal (M/D), nama hari, icon cuaca, suhu, kota

import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { COLORS, formatP5Date } from '../utils/theme';
import WeatherIcon from './WeatherIcon';

const P5Header = ({ weather, weatherLoading, locationName, onRefreshWeather }) => {
  const [dateInfo, setDateInfo] = useState(formatP5Date());

  // Update jam setiap menit
  useEffect(() => {
    setDateInfo(formatP5Date());
    const timer = setInterval(() => setDateInfo(formatP5Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  return (
    <View style={styles.wrapper}>
      {/* Background stripe diagonal khas P5 */}
      <View style={styles.diagonalStripe} />

      <View style={styles.container}>
        {/* ── Bagian Kiri: Tanggal + Hari (gaya screenshot Persona 5) ── */}
        <View style={styles.dateSection}>
          {/* Angka besar M/D */}
          <View style={styles.dateBadge}>
            <Text style={styles.dateNumber}>{dateInfo.monthDay}</Text>
            {/* Hiasan bintang kecil kanan atas (mirip P5 UI) */}
            <View style={styles.starAccent}>
              <Text style={styles.starText}>✦</Text>
            </View>
          </View>

          {/* Nama hari + kanji Jepang */}
          <View style={styles.dayRow}>
            <Text style={styles.dayName}>{dateInfo.dayName}</Text>
            <View style={styles.dayJPBadge}>
              <Text style={styles.dayJP}>{dateInfo.dayJP}</Text>
            </View>
          </View>

          {/* Waktu + label (Morning/Afternoon/Evening) */}
          <View style={styles.timeRow}>
            <Text style={styles.timeText}>
              {dateInfo.hour}:{dateInfo.minute}
            </Text>
            <Text style={styles.timePeriod}>{dateInfo.timeLabel}</Text>
          </View>
        </View>

        {/* ── Divider ── */}
        <View style={styles.divider} />

        {/* ── Bagian Kanan: Cuaca ── */}
        <TouchableOpacity style={styles.weatherSection} onPress={onRefreshWeather}>
          {weatherLoading ? (
            <ActivityIndicator color={COLORS.red} size="small" />
          ) : weather ? (
            <>
              <WeatherIcon iconName={weather.iconName} size={42} />
              <Text style={styles.tempText}>
                {weather.temp !== '--' ? `${weather.temp}°` : '--°'}
              </Text>
              <Text style={styles.cityText} numberOfLines={1}>
                {locationName}
              </Text>
              <Text style={styles.descText} numberOfLines={1}>
                {weather.description}
              </Text>
            </>
          ) : (
            <Ionicons name="cloud-offline-outline" size={32} color={COLORS.textMuted} />
          )}

          {/* Ikon refresh kecil */}
          <Ionicons
            name="refresh-outline"
            size={12}
            color={COLORS.textMuted}
            style={styles.refreshIcon}
          />
        </TouchableOpacity>
      </View>

      {/* Garis merah bawah khas P5 */}
      <View style={styles.bottomBorder} />
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: COLORS.black,
    position: 'relative',
    // overflow: 'hidden' dihapus — ini yang memotong teks di kanan
  },
  diagonalStripe: {
    position: 'absolute',
    top: -20,
    right: -30,
    width: 120,
    height: 200,
    backgroundColor: COLORS.red,
    transform: [{ rotate: '-15deg' }],
    opacity: 0.08,
  },
  container: {
    flexDirection: 'row',
    paddingLeft: 16,
    paddingRight: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  // ── Date Section ──
  dateSection: {
    flex: 1,
    paddingLeft: 6, // ruang ekstra untuk italic + shadow kiri
  },
  dateBadge: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    position: 'relative',
  },
  dateNumber: {
    fontSize: 48,
    fontWeight: '900',
    color: COLORS.white,
    letterSpacing: -1,
    lineHeight: 52,
    fontStyle: 'italic',
    textShadowColor: COLORS.red,
    textShadowOffset: { width: 3, height: 3 },
    textShadowRadius: 0,
  },
  starAccent: {
    backgroundColor: COLORS.red,
    borderRadius: 0,
    paddingHorizontal: 4,
    paddingVertical: 2,
    marginLeft: 4,
    marginTop: 6,
  },
  starText: {
    color: COLORS.white,
    fontSize: 10,
    fontWeight: '900',
  },
  dayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 2,
  },
  dayName: {
    fontSize: 16,
    fontWeight: '900',
    color: COLORS.white,
    letterSpacing: 3,
    textTransform: 'uppercase',
    fontStyle: 'italic',
    textShadowColor: COLORS.red,
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 0,
  },
  dayJPBadge: {
    backgroundColor: COLORS.red,
    paddingHorizontal: 6,
    paddingVertical: 2,
    transform: [{ rotate: '-2deg' }],
  },
  dayJP: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '900',
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
    marginTop: 4,
  },
  timeText: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.red,
    letterSpacing: 1,
  },
  timePeriod: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textSecondary,
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  // ── Divider ──
  divider: {
    width: 2,
    height: 70,
    backgroundColor: COLORS.red,
    marginHorizontal: 16,
    opacity: 0.6,
  },
  // ── Weather Section ──
  weatherSection: {
    alignItems: 'center',
    width: 100,       // lebar tetap yang cukup
    flexShrink: 0,    // jangan menyusut
  },
  tempText: {
    fontSize: 22,
    fontWeight: '900',
    color: COLORS.white,
    marginTop: 2,
    fontStyle: 'italic',
    includeFontPadding: false,
  },
  cityText: {
    fontSize: 10,
    color: COLORS.textSecondary,
    fontWeight: '700',
    letterSpacing: 0.5, // kurangi letterSpacing agar teks muat
    textTransform: 'uppercase',
    marginTop: 2,
    textAlign: 'center',
    width: '100%',    // pastikan pakai full width weatherSection
  },
  descText: {
    fontSize: 9,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginTop: 1,
    textTransform: 'capitalize',
  },
  refreshIcon: {
    marginTop: 4,
  },
  bottomBorder: {
    height: 3,
    backgroundColor: COLORS.red,
  },
});

export default P5Header;