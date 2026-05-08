// src/utils/theme.js
// Design System Persona 5 — warna, font, spacing

export const COLORS = {
  // Core P5 palette
  red: '#E8001A',
  redDark: '#B0001A',
  redLight: '#FF1A32',
  black: '#0A0A0A',
  white: '#FAFAFA',
  offWhite: '#F0EDE8',

  // UI colors
  cardBg: '#141414',
  cardBorder: '#E8001A',
  inputBg: '#1E1E1E',
  inputBorder: '#333333',
  placeholder: '#666666',

  // Priority colors
  priorityHigh: '#FF1A32',
  priorityNormal: '#FFD700',
  priorityLow: '#4CAF50',

  // Text
  textPrimary: '#FAFAFA',
  textSecondary: '#AAAAAA',
  textMuted: '#666666',

  // Category colors
  categories: {
    'Kuliah': '#E8001A',
    'Pribadi': '#FFD700',
    'Kerja': '#4FC3F7',
    'Umum': '#AAAAAA',
    'Penting': '#FF6B35',
  },
};

export const FONTS = {
  // Expo Google Fonts — pasang dengan: expo install @expo-google-fonts/bebas-neue
  display: 'BebasNeue_400Regular',   // Untuk angka tanggal besar
  heading: 'System',                  // Fallback bold system
  body: 'System',
};

export const PRIORITY = {
  high: { label: 'TINGGI', color: '#FF1A32', emoji: '🔴' },
  normal: { label: 'NORMAL', color: '#FFD700', emoji: '🟡' },
  low: { label: 'RENDAH', color: '#4CAF50', emoji: '🟢' },
};

export const CATEGORIES = ['Kuliah', 'Pribadi', 'Kerja', 'Umum', 'Penting'];

export const DAYS_ID = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
export const DAYS_JP = ['日', '月', '火', '水', '木', '金', '土'];
export const MONTHS_ID = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

// Helper format tanggal gaya Persona 5: "7/21" + "TUESDAY 火"
export const formatP5Date = (date = new Date()) => {
  const d = new Date(date);
  return {
    monthDay: `${d.getMonth() + 1}/${d.getDate()}`,   // "7/21"
    dayName: DAYS_ID[d.getDay()].toUpperCase(),         // "SELASA"
    dayJP: DAYS_JP[d.getDay()],                         // "火"
    year: d.getFullYear(),
    month: MONTHS_ID[d.getMonth()],
    hour: String(d.getHours()).padStart(2, '0'),
    minute: String(d.getMinutes()).padStart(2, '0'),
    ampm: d.getHours() < 12 ? 'AM' : 'PM',
    timeLabel: d.getHours() < 12 ? 'Morning' : d.getHours() < 17 ? 'Afternoon' : 'Evening',
  };
};

// Shadow style untuk card bergaya P5
export const P5_SHADOW = {
  shadowColor: '#E8001A',
  shadowOffset: { width: 3, height: 3 },
  shadowOpacity: 0.4,
  shadowRadius: 0,
  elevation: 6,
};
