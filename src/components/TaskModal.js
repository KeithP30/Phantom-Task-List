// src/components/TaskModal.js
// Modal untuk Create dan Edit task — full CRUD UI

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Modal,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, CATEGORIES, PRIORITY } from '../utils/theme';
import { createTask, updateTask } from '../services/taskService';
import { useAuth } from '../hooks/useAuth';

const TaskModal = ({ visible, task, onClose }) => {
  const { user } = useAuth();
  const isEdit = !!task;

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Umum');
  const [priority, setPriority] = useState('normal');
  const [date, setDate] = useState(''); // Format: YYYY-MM-DD
  const [time, setTime] = useState(''); // Format: HH:MM
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Isi form saat edit
  useEffect(() => {
    if (task) {
      setTitle(task.title || '');
      setDescription(task.description || '');
      setCategory(task.category || 'Umum');
      setPriority(task.priority || 'normal');
      setDate(task.date || '');
      setTime(task.time || '');
    } else {
      resetForm();
    }
  }, [task, visible]);

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setCategory('Umum');
    setPriority('normal');
    setDate('');
    setTime('');
    setError('');
  };

  const handleSubmit = async () => {
    if (!title.trim()) {
      setError('Judul task tidak boleh kosong!');
      return;
    }

    setLoading(true);
    setError('');

    const data = { 
      title: title.trim(), 
      description: description.trim(), 
      category, 
      priority,
      date,
      time 
    };

    let result;
    if (isEdit) {
      result = await updateTask(task.id, data);
    } else {
      result = await createTask(user.uid, data);
    }

    setLoading(false);

    if (result.success) {
      resetForm();
      onClose();
    } else {
      setError(result.error || 'Gagal menyimpan task.');
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.overlay}
      >
        <View style={styles.sheet}>
          {/* ── Header Modal ── */}
          <View style={styles.header}>
            <View style={styles.headerAccent} />
            <Text style={styles.headerTitle}>
              {isEdit ? 'EDIT TASK' : 'TASK BARU'}
            </Text>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={24} color={COLORS.white} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
            {/* Error */}
            {error ? (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            {/* Judul */}
            <Text style={styles.label}>JUDUL *</Text>
            <TextInput
              style={styles.input}
              value={title}
              onChangeText={setTitle}
              placeholder="Nama task..."
              placeholderTextColor={COLORS.placeholder}
              maxLength={80}
              autoCapitalize="characters"
            />

            {/* Deskripsi */}
            <Text style={styles.label}>DESKRIPSI</Text>
            <TextInput
              style={[styles.input, styles.inputMulti]}
              value={description}
              onChangeText={setDescription}
              placeholder="Detail task (opsional)..."
              placeholderTextColor={COLORS.placeholder}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
            />

            {/* Kategori */}
            <Text style={styles.label}>KATEGORI</Text>
            <View style={styles.chipRow}>
              {CATEGORIES.map((cat) => (
                <TouchableOpacity
                  key={cat}
                  style={[
                    styles.chip,
                    category === cat && styles.chipActive,
                    { borderColor: COLORS.categories[cat] || COLORS.red },
                  ]}
                  onPress={() => setCategory(cat)}
                >
                  <Text
                    style={[
                      styles.chipText,
                      { color: category === cat ? COLORS.black : COLORS.categories[cat] || COLORS.white },
                    ]}
                  >
                    {cat}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Tenggat Waktu (Deadline) */}
            <Text style={styles.label}>TENGGAT WAKTU (DEADLINE)</Text>
            <View style={styles.datetimeRow}>
              <TouchableOpacity 
                style={styles.datetimeBtn} 
                onPress={() => setShowDatePicker(true)}
              >
                <Ionicons name="calendar-outline" size={18} color={COLORS.red} />
                <Text style={styles.datetimeText}>
                  {date || 'Pilih Tanggal'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={styles.datetimeBtn} 
                onPress={() => setShowTimePicker(true)}
              >
                <Ionicons name="time-outline" size={18} color={COLORS.red} />
                <Text style={styles.datetimeText}>
                  {time || 'Pilih Jam'}
                </Text>
              </TouchableOpacity>
              
              {(date || time) ? (
                <TouchableOpacity onPress={() => { setDate(''); setTime(''); }}>
                  <Ionicons name="close-circle" size={24} color={COLORS.textMuted} />
                </TouchableOpacity>
              ) : null}
            </View>

            {showDatePicker && (
              <DateTimePicker
                value={date ? new Date(date) : new Date()}
                mode="date"
                display="default"
                onChange={(event, selectedDate) => {
                  setShowDatePicker(Platform.OS === 'ios');
                  if (selectedDate) {
                    const y = selectedDate.getFullYear();
                    const m = String(selectedDate.getMonth() + 1).padStart(2, '0');
                    const d = String(selectedDate.getDate()).padStart(2, '0');
                    setDate(`${y}-${m}-${d}`);
                  }
                }}
              />
            )}

            {showTimePicker && (
              <DateTimePicker
                value={time ? new Date(`1970-01-01T${time}:00`) : new Date()}
                mode="time"
                display="default"
                onChange={(event, selectedDate) => {
                  setShowTimePicker(Platform.OS === 'ios');
                  if (selectedDate) {
                    const h = String(selectedDate.getHours()).padStart(2, '0');
                    const min = String(selectedDate.getMinutes()).padStart(2, '0');
                    setTime(`${h}:${min}`);
                  }
                }}
              />
            )}

            {/* Priority */}
            <Text style={styles.label}>PRIORITAS</Text>
            <View style={styles.chipRow}>
              {Object.entries(PRIORITY).map(([key, val]) => (
                <TouchableOpacity
                  key={key}
                  style={[
                    styles.chip,
                    priority === key && [styles.chipActive, { backgroundColor: val.color }],
                    { borderColor: val.color },
                  ]}
                  onPress={() => setPriority(key)}
                >
                  <Text
                    style={[
                      styles.chipText,
                      { color: priority === key ? COLORS.black : val.color },
                    ]}
                  >
                    {val.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Submit button */}
            <TouchableOpacity
              style={[styles.submitBtn, loading && styles.submitBtnDisabled]}
              onPress={handleSubmit}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color={COLORS.white} />
              ) : (
                <>
                  <Ionicons
                    name={isEdit ? 'checkmark-circle' : 'add-circle'}
                    size={20}
                    color={COLORS.white}
                  />
                  <Text style={styles.submitText}>
                    {isEdit ? 'SIMPAN PERUBAHAN' : 'TAMBAH TASK'}
                  </Text>
                </>
              )}
            </TouchableOpacity>

            <View style={{ height: 30 }} />
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#111111',
    borderTopLeftRadius: 0,
    borderTopRightRadius: 0,
    maxHeight: '85%',
    borderTopWidth: 3,
    borderTopColor: COLORS.red,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#2A2A2A',
  },
  headerAccent: {
    width: 4,
    height: 20,
    backgroundColor: COLORS.red,
    transform: [{ rotate: '-5deg' }],
  },
  headerTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: '900',
    color: COLORS.white,
    letterSpacing: 3,
    fontStyle: 'italic',
  },
  body: {
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  errorBox: {
    backgroundColor: '#2A0000',
    borderLeftWidth: 3,
    borderLeftColor: COLORS.red,
    padding: 10,
    marginBottom: 16,
  },
  errorText: {
    color: COLORS.red,
    fontSize: 13,
    fontWeight: '700',
  },
  label: {
    fontSize: 11,
    fontWeight: '900',
    color: COLORS.textMuted,
    letterSpacing: 2,
    marginBottom: 8,
    marginTop: 16,
  },
  input: {
    backgroundColor: COLORS.inputBg,
    borderWidth: 1,
    borderColor: COLORS.inputBorder,
    color: COLORS.white,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  inputMulti: {
    minHeight: 80,
    paddingTop: 12,
  },
  datetimeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  datetimeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.inputBg,
    borderWidth: 1,
    borderColor: COLORS.inputBorder,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
    flex: 1,
  },
  datetimeText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '700',
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    borderWidth: 1.5,
    paddingHorizontal: 14,
    paddingVertical: 7,
    transform: [{ rotate: '-1deg' }],
  },
  chipActive: {
    backgroundColor: COLORS.red,
    borderColor: COLORS.red,
  },
  chipText: {
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  submitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.red,
    paddingVertical: 16,
    marginTop: 28,
    gap: 10,
    transform: [{ rotate: '-0.5deg' }],
    shadowColor: COLORS.red,
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 0.6,
    shadowRadius: 0,
    elevation: 8,
  },
  submitBtnDisabled: {
    opacity: 0.6,
  },
  submitText: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: '900',
    letterSpacing: 2,
  },
});

export default TaskModal;
