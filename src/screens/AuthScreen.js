// src/screens/AuthScreen.js
// Login & Register bergaya Persona 5

import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
  StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { loginUser, registerUser } from '../services/authService';
import { COLORS } from '../utils/theme';

const AuthScreen = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    setError('');

    if (!email.trim() || !password.trim()) {
      setError('Email dan password harus diisi!');
      return;
    }
    if (!isLogin && !name.trim()) {
      setError('Nama tidak boleh kosong!');
      return;
    }

    setLoading(true);
    let result;

    if (isLogin) {
      result = await loginUser(email.trim(), password);
    } else {
      result = await registerUser(email.trim(), password, name.trim());
    }

    setLoading(false);

    if (!result.success) {
      setError(result.error);
    }
    // Jika sukses, AuthProvider akan otomatis update user state
    // dan navigator akan berpindah ke HomeScreen
  };

  const switchMode = () => {
    setIsLogin(!isLogin);
    setError('');
    setName('');
    setEmail('');
    setPassword('');
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.black} />

      {/* Background decorative elements */}
      <View style={styles.bgDiagonal1} />
      <View style={styles.bgDiagonal2} />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
        >
          {/* ── Logo / Title ── */}
          <View style={styles.logoArea}>
            {/* Ikon mask khas Phantom Thieves */}
            <View style={styles.maskIcon}>
              <Text style={styles.maskEmoji}>🎭</Text>
            </View>
            <Text style={styles.appTitle}>PHANTOM</Text>
            <Text style={styles.appSubtitle}>TASK LIST</Text>
            <View style={styles.titleUnderline} />
          </View>

          {/* ── Form Card ── */}
          <View style={styles.card}>
            {/* Tab switcher Login/Register */}
            <View style={styles.tabRow}>
              <TouchableOpacity
                style={[styles.tab, isLogin && styles.tabActive]}
                onPress={() => setIsLogin(true)}
              >
                <Text style={[styles.tabText, isLogin && styles.tabTextActive]}>
                  LOGIN
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.tab, !isLogin && styles.tabActive]}
                onPress={() => setIsLogin(false)}
              >
                <Text style={[styles.tabText, !isLogin && styles.tabTextActive]}>
                  DAFTAR
                </Text>
              </TouchableOpacity>
            </View>

            {/* Error message */}
            {error ? (
              <View style={styles.errorBox}>
                <Ionicons name="alert-circle" size={14} color={COLORS.red} />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            {/* Nama (hanya saat register) */}
            {!isLogin && (
              <>
                <Text style={styles.label}>NAMA</Text>
                <View style={styles.inputWrap}>
                  <Ionicons name="person-outline" size={18} color={COLORS.placeholder} />
                  <TextInput
                    style={styles.input}
                    value={name}
                    onChangeText={setName}
                    placeholder="Nama kamu..."
                    placeholderTextColor={COLORS.placeholder}
                    autoCapitalize="words"
                  />
                </View>
              </>
            )}

            {/* Email */}
            <Text style={styles.label}>EMAIL</Text>
            <View style={styles.inputWrap}>
              <Ionicons name="mail-outline" size={18} color={COLORS.placeholder} />
              <TextInput
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                placeholder="email@example.com"
                placeholderTextColor={COLORS.placeholder}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>

            {/* Password */}
            <Text style={styles.label}>PASSWORD</Text>
            <View style={styles.inputWrap}>
              <Ionicons name="lock-closed-outline" size={18} color={COLORS.placeholder} />
              <TextInput
                style={styles.input}
                value={password}
                onChangeText={setPassword}
                placeholder="Min. 6 karakter"
                placeholderTextColor={COLORS.placeholder}
                secureTextEntry={!showPass}
                autoCapitalize="none"
              />
              <TouchableOpacity onPress={() => setShowPass(!showPass)}>
                <Ionicons
                  name={showPass ? 'eye-off-outline' : 'eye-outline'}
                  size={18}
                  color={COLORS.placeholder}
                />
              </TouchableOpacity>
            </View>

            {/* Submit */}
            <TouchableOpacity
              style={[styles.submitBtn, loading && { opacity: 0.6 }]}
              onPress={handleSubmit}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color={COLORS.white} />
              ) : (
                <Text style={styles.submitText}>
                  {isLogin ? '— MASUK —' : '— DAFTAR —'}
                </Text>
              )}
            </TouchableOpacity>

            {/* Switch mode */}
            <TouchableOpacity style={styles.switchBtn} onPress={switchMode}>
              <Text style={styles.switchText}>
                {isLogin
                  ? 'Belum punya akun? Daftar sekarang'
                  : 'Sudah punya akun? Login'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Footer */}
          <Text style={styles.footer}>PHANTOM THIEVES © 2026</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.black,
  },
  bgDiagonal1: {
    position: 'absolute',
    top: -50,
    left: -50,
    width: 200,
    height: 400,
    backgroundColor: COLORS.red,
    transform: [{ rotate: '-20deg' }],
    opacity: 0.12,
  },
  bgDiagonal2: {
    position: 'absolute',
    bottom: -100,
    right: -60,
    width: 180,
    height: 350,
    backgroundColor: COLORS.red,
    transform: [{ rotate: '15deg' }],
    opacity: 0.08,
  },
  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 40,
  },
  // ── Logo ──
  logoArea: {
    alignItems: 'center',
    marginBottom: 32,
  },
  maskIcon: {
    width: 72,
    height: 72,
    backgroundColor: COLORS.red,
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ rotate: '-5deg' }],
    marginBottom: 12,
    shadowColor: COLORS.red,
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 0.8,
    shadowRadius: 0,
    elevation: 10,
  },
  maskEmoji: {
    fontSize: 36,
  },
  appTitle: {
    fontSize: 42,
    fontWeight: '900',
    color: COLORS.white,
    letterSpacing: 8,
    fontStyle: 'italic',
    textShadowColor: COLORS.red,
    textShadowOffset: { width: 4, height: 4 },
    textShadowRadius: 0,
  },
  appSubtitle: {
    fontSize: 16,
    fontWeight: '900',
    color: COLORS.red,
    letterSpacing: 6,
    marginTop: -4,
  },
  titleUnderline: {
    width: 60,
    height: 3,
    backgroundColor: COLORS.red,
    marginTop: 8,
    transform: [{ rotate: '-2deg' }],
  },
  // ── Form Card ──
  card: {
    backgroundColor: '#111111',
    borderWidth: 2,
    borderColor: '#2A2A2A',
    borderTopColor: COLORS.red,
    padding: 24,
  },
  tabRow: {
    flexDirection: 'row',
    marginBottom: 24,
    borderBottomWidth: 1,
    borderBottomColor: '#2A2A2A',
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
  },
  tabActive: {
    borderBottomWidth: 3,
    borderBottomColor: COLORS.red,
    marginBottom: -1,
  },
  tabText: {
    fontSize: 13,
    fontWeight: '900',
    color: COLORS.textMuted,
    letterSpacing: 2,
  },
  tabTextActive: {
    color: COLORS.white,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#1A0000',
    borderLeftWidth: 3,
    borderLeftColor: COLORS.red,
    padding: 10,
    marginBottom: 16,
  },
  errorText: {
    color: COLORS.red,
    fontSize: 12,
    fontWeight: '700',
    flex: 1,
  },
  label: {
    fontSize: 10,
    fontWeight: '900',
    color: COLORS.textMuted,
    letterSpacing: 2,
    marginBottom: 6,
    marginTop: 14,
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.inputBg,
    borderWidth: 1,
    borderColor: COLORS.inputBorder,
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 10,
  },
  input: {
    flex: 1,
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '600',
  },
  submitBtn: {
    backgroundColor: COLORS.red,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 28,
    transform: [{ rotate: '-0.5deg' }],
    shadowColor: COLORS.red,
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 0.6,
    shadowRadius: 0,
    elevation: 8,
  },
  submitText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 4,
  },
  switchBtn: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  switchText: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: '600',
  },
  footer: {
    textAlign: 'center',
    color: COLORS.textMuted,
    fontSize: 10,
    letterSpacing: 2,
    marginTop: 24,
    fontWeight: '700',
  },
});

export default AuthScreen;
