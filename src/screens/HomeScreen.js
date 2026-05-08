// src/screens/HomeScreen.js
// Dashboard utama — Header P5, cuaca realtime, daftar task dengan CRUD

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  StatusBar,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import P5Header from '../components/P5Header';
import TaskCard from '../components/TaskCard';
import TaskModal from '../components/TaskModal';
import { COLORS } from '../utils/theme';
import { useAuth } from '../hooks/useAuth';
import { useWeather } from '../hooks/useWeather';
import { subscribeToTasks } from '../services/taskService';
import { logoutUser } from '../services/authService';
import * as Notifications from 'expo-notifications';

const FILTERS = ['SEMUA', 'AKTIF', 'SELESAI'];

const HomeScreen = () => {
  const { user } = useAuth();
  const { weather, loading: weatherLoading, locationName, refresh: refreshWeather } = useWeather();

  const [tasks, setTasks] = useState([]);
  const [tasksLoading, setTasksLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [filter, setFilter] = useState('SEMUA');

  // ── Setup Notifications ──
  useEffect(() => {
    const requestPermissions = async () => {
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;
      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }
      if (finalStatus !== 'granted') {
        console.log('Failed to get push token for push notification!');
        return;
      }
    };
    requestPermissions();
  }, []);

  // ── Realtime subscription ke Firestore ──
  useEffect(() => {
    if (!user) return;
    setTasksLoading(true);

    const unsubscribe = subscribeToTasks(
      user.uid,
      (updatedTasks) => {
        setTasks(updatedTasks);
        setTasksLoading(false);
      },
      (error) => {
        console.error(error);
        setTasksLoading(false);
      }
    );

    return () => unsubscribe(); // Cleanup saat unmount
  }, [user]);

  // ── Filter tasks ──
  const filteredTasks = tasks.filter((t) => {
    if (filter === 'AKTIF') return !t.completed;
    if (filter === 'SELESAI') return t.completed;
    return true;
  });

  const completedCount = tasks.filter((t) => t.completed).length;
  const totalCount = tasks.length;

  const handleEdit = (task) => {
    setEditingTask(task);
    setModalVisible(true);
  };

  const handleCloseModal = () => {
    setModalVisible(false);
    setEditingTask(null);
  };

  const handleLogout = () => {
    Alert.alert('LOGOUT', 'Yakin ingin keluar?', [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Keluar',
        style: 'destructive',
        onPress: async () => await logoutUser(),
      },
    ]);
  };

  // ── Header FlatList (komponen di atas list task) ──
  const ListHeader = () => (
    <>
      {/* P5 Date + Weather Header */}
      <P5Header
        weather={weather}
        weatherLoading={weatherLoading}
        locationName={locationName}
        onRefreshWeather={refreshWeather}
      />

      {/* User greeting + logout */}
      <View style={styles.greetingRow}>
        <View>
          <Text style={styles.greetingName}>
            {user?.displayName?.toUpperCase() || 'PHANTOM'}
          </Text>
          <Text style={styles.greetingSub}>
            {completedCount}/{totalCount} task selesai
          </Text>
        </View>
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={20} color={COLORS.textSecondary} />
        </TouchableOpacity>
      </View>

      {/* Progress bar */}
      <View style={styles.progressContainer}>
        <View style={styles.progressBg}>
          <View
            style={[
              styles.progressFill,
              { width: totalCount > 0 ? `${(completedCount / totalCount) * 100}%` : '0%' },
            ]}
          />
        </View>
        <Text style={styles.progressLabel}>
          {totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0}%
        </Text>
      </View>

      {/* Filter tabs */}
      <View style={styles.filterRow}>
        {FILTERS.map((f) => (
          <TouchableOpacity
            key={f}
            style={[styles.filterTab, filter === f && styles.filterTabActive]}
            onPress={() => setFilter(f)}
          >
            <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>
              {f}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Loading indicator */}
      {tasksLoading && (
        <View style={styles.loadingRow}>
          <ActivityIndicator color={COLORS.red} size="small" />
          <Text style={styles.loadingText}>Memuat task...</Text>
        </View>
      )}
    </>
  );

  const ListEmpty = () => (
    !tasksLoading && (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyIcon}>📋</Text>
        <Text style={styles.emptyTitle}>TIDAK ADA TASK</Text>
        <Text style={styles.emptyText}>
          {filter !== 'SEMUA' ? 'Coba ganti filter' : 'Tekan tombol + untuk menambah task pertama!'}
        </Text>
      </View>
    )
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.black} />
      <SafeAreaView style={styles.safe} edges={['top']}>
        <FlatList
          data={filteredTasks}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <TaskCard task={item} onEdit={handleEdit} />
          )}
          ListHeaderComponent={ListHeader}
          ListEmptyComponent={ListEmpty}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />

        {/* FAB — Tombol tambah task */}
        <TouchableOpacity
          style={styles.fab}
          onPress={() => {
            setEditingTask(null);
            setModalVisible(true);
          }}
        >
          <Ionicons name="add" size={28} color={COLORS.white} />
        </TouchableOpacity>

        {/* Modal Create/Edit */}
        <TaskModal
          visible={modalVisible}
          task={editingTask}
          onClose={handleCloseModal}
        />
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A0A',
  },
  safe: {
    flex: 1,
  },
  listContent: {
    paddingBottom: 100,
  },
  // ── Greeting ──
  greetingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 8,
  },
  greetingName: {
    fontSize: 20,
    fontWeight: '900',
    color: COLORS.white,
    letterSpacing: 3,
    fontStyle: 'italic',
    textShadowColor: COLORS.red,
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 0,
  },
  greetingSub: {
    fontSize: 11,
    color: COLORS.textMuted,
    fontWeight: '700',
    letterSpacing: 1,
    marginTop: 2,
  },
  logoutBtn: {
    padding: 8,
  },
  // ── Progress ──
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    gap: 10,
    marginBottom: 16,
  },
  progressBg: {
    flex: 1,
    height: 4,
    backgroundColor: '#2A2A2A',
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.red,
  },
  progressLabel: {
    fontSize: 11,
    fontWeight: '900',
    color: COLORS.red,
    minWidth: 30,
    textAlign: 'right',
  },
  // ── Filter ──
  filterRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 8,
    marginBottom: 12,
  },
  filterTab: {
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderWidth: 1,
    borderColor: '#2A2A2A',
  },
  filterTabActive: {
    borderColor: COLORS.red,
    backgroundColor: '#1A0000',
  },
  filterText: {
    fontSize: 11,
    fontWeight: '900',
    color: COLORS.textMuted,
    letterSpacing: 1,
  },
  filterTextActive: {
    color: COLORS.red,
  },
  // ── Loading ──
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 16,
  },
  loadingText: {
    color: COLORS.textMuted,
    fontSize: 12,
    fontWeight: '700',
  },
  // ── Empty ──
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 60,
    paddingHorizontal: 32,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: COLORS.textSecondary,
    letterSpacing: 4,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 13,
    color: COLORS.textMuted,
    textAlign: 'center',
    lineHeight: 20,
  },
  // ── FAB ──
  fab: {
    position: 'absolute',
    bottom: 28,
    right: 24,
    width: 58,
    height: 58,
    backgroundColor: COLORS.red,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.red,
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 0.7,
    shadowRadius: 0,
    elevation: 12,
    transform: [{ rotate: '2deg' }],
  },
});

export default HomeScreen;
